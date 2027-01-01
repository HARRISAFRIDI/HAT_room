import asyncio
import hashlib
import json
import uuid
from datetime import UTC, datetime, timedelta

from sqlalchemy import and_, or_, select, text

from core.config import get_settings
from core.errors import AppError, bad_request, conflict, forbidden, not_found
from models import Attempt, AttemptQuestion, Question, Result, Subject, Topic
from services.ai import admin, analytics, keys, study, tutor
from services.premium_service import is_premium

EXPLANATION_VERSION = 1


async def settings(db):
    row = dict((await db.execute(text("SELECT * FROM hatroom_ai.settings"))).mappings().one())
    row["ciphertext"] = row["ciphertext"] or get_settings().ai_bootstrap_ciphertext
    return row


async def locked(db, uid):
    a = Attempt
    cutoff = datetime.now(UTC) - timedelta(seconds=get_settings().attempt_grace_seconds)
    return bool(
        await db.scalar(
            select(a.id)
            .where(
                a.user_id == uid,
                or_(
                    and_(
                        a.mode.in_(("full_mock", "past_paper")),
                        a.status == "in_progress",
                        or_(a.deadline_at.is_(None), a.deadline_at >= cutoff),
                    ),
                    and_(
                        a.essay_status == "in_progress",
                        or_(a.essay_deadline_at.is_(None), a.essay_deadline_at >= cutoff),
                    ),
                ),
            )
            .limit(1)
        )
    )


async def check_access(db, uid, mode):
    config = await settings(db)
    if not config[mode] or not config["ciphertext"]:
        raise forbidden("This assistant is currently disabled.")
    if await locked(db, uid):
        raise forbidden("AI is paused during timed tests. Submit your test to continue.")
    return config


async def question(db, uid, request):
    a, aq, q = Attempt, AttemptQuestion, Question
    stmt = (
        select(q, aq.selected_option, Subject.name, Topic.name)
        .select_from(a)
        .join(aq, aq.attempt_id == a.id)
        .join(q, q.id == aq.question_id)
        .join(Subject, Subject.id == aq.subject_id)
        .outerjoin(Topic, Topic.id == q.topic_id)
        .where(a.user_id == uid)
    )
    if request.question_id:
        stmt = stmt.where(a.status == "submitted", q.id == request.question_id).order_by(
            a.submitted_at.desc()
        )
    else:
        stmt = stmt.where(
            a.id == request.attempt_id,
            aq.position == request.position,
            or_(
                a.status == "submitted",
                and_(
                    aq.is_checked, a.mode.in_(("topic", "subject", "section", "quiz", "mistakes"))
                ),
            ),
        )
    row = (await db.execute(stmt.limit(1))).first()
    if not row:
        raise not_found("Checked or submitted question")
    item, selected, subject, topic = row
    mcq = dict(
        subject=subject,
        topic=topic,
        question=item.stem,
        diagram_present=bool(item.image_url),
        options=[item.option_a, item.option_b, item.option_c, item.option_d],
        correct=item.correct_option,
        explanation=item.explanation,
        solution=item.solution,
    )
    version = [EXPLANATION_VERSION, item.id, item.image_url, mcq]
    digest = hashlib.sha256(json.dumps(version, sort_keys=True).encode()).hexdigest()
    return digest, mcq, selected


async def reserve_cache(db, digest, lease):
    # A short database lease coalesces misses across Vercel workers without
    # keeping a transaction open during generation. Crashed workers expire.
    for _ in range(15):
        args = {"hash": digest, "lease": lease}
        answer = await db.scalar(
            text("SELECT answer FROM hatroom_ai.explanations WHERE hash=:hash"), args
        )
        if answer:
            return answer
        if await db.scalar(
            text("""
            INSERT INTO hatroom_ai.explanations AS e(hash,lease) VALUES (:hash,:lease)
            ON CONFLICT(hash) DO UPDATE SET lease=:lease, started=now()
            WHERE e.answer IS NULL AND e.started < now() - interval '90 seconds'
            RETURNING true"""),
            args,
        ):
            return None
        await db.commit()
        await asyncio.sleep(1)
    raise conflict("This explanation is still being prepared. Please reopen it shortly.")


async def history(db, params):
    rows = (
        (
            await db.execute(
                text("""
        SELECT message,answer FROM hatroom_ai.turns WHERE student=:uid AND thread=:thread
        ORDER BY id DESC LIMIT 12"""),
                params,
            )
        )
        .mappings()
        .all()
    )
    return [dict(row) for row in reversed(rows)]


async def chat(db, user, request, *, emit=None):
    uid = user.id
    config = await check_access(db, uid, request.mode)
    staff = user.role == "admin" and request.mode == "general" and not request.action
    limit = config["premium_limit" if staff or is_premium(user) else "free_limit"]
    params = {
        "uid": uid,
        "thread": "admin" if staff else "general",
        "lease": uuid.uuid4(),
        "limit": limit,
        "day": (datetime.now(UTC) + timedelta(hours=5)).date(),
    }
    context = {}
    explanation = None
    if request.mode == "question":
        digest, mcq, selected = await question(db, uid, request)
        params["thread"] = digest
        context["mcq"] = mcq
        if request.message:
            context["student_choice"] = selected
            explanation = await db.scalar(
                text("SELECT answer FROM hatroom_ai.explanations WHERE hash=:thread"), params
            )
            if not explanation:
                raise bad_request("Open the question explanation first.")
            context["explanation"] = explanation
    progress = []
    if staff and request.message:
        context["admin"] = await admin.snapshot(db, request.message)
    elif request.action == "readiness":
        query = (
            select(Result.score, Result.total_marks, Result.subject_breakdown)
            .join(Attempt, Attempt.id == Result.attempt_id)
            .where(
                Attempt.user_id == uid,
                Attempt.status == "submitted",
                Attempt.mode == "full_mock",
            )
            .order_by(Attempt.submitted_at.desc())
            .limit(5)
        )
        query = query.where(Attempt.category_id == user.preferred_category_id)
        rows = await db.execute(query)
        progress = [dict(r) for r in rows.mappings()]
    if request.action:
        context["action"] = request.action
        context["study_data"] = await study.snapshot(db, user, request)
        if request.action == "readiness":
            context["recent_mocks"] = progress
        # Reuse only the initial report, never another session's follow-ups.
        version = [user.preferred_category_id, request.lesson_id, context]
        if request.action in study.COACH_ACTIONS:
            version.append("coach-v1")
        digest = hashlib.sha256(json.dumps(version, sort_keys=True).encode()).hexdigest()
        params["thread"] = "general:" + digest
    report = []
    if request.action and request.message:
        report = await history(db, params)
        if not report:
            raise conflict("Your study data changed. Reopen the report to refresh it.")
    if not request.action or request.message:
        params["thread"] += f":{request.session_id}"
    turns = report[:1] + await history(db, params)
    if not request.message:
        if request.mode == "question":
            explanation = await reserve_cache(db, digest, params["lease"])
        if explanation or (request.mode == "general" and (not request.action or turns)):
            if explanation:
                await check_access(db, uid, request.mode)
            used = await db.scalar(
                text("SELECT used FROM hatroom_ai.usage WHERE student=:uid AND day=:day"), params
            )
            return dict(explanation=explanation, turns=turns, remaining=max(0, limit - (used or 0)))
    else:
        context.update(message=request.message, history=turns[-5:])

    entries = keys.entries(config["ciphertext"])
    credentials = [keys.try_decrypt(entry) for entry in entries]
    if not any(credentials):
        raise AppError(503, "ai_config", "AI credentials need administrator attention.")
    used = await db.scalar(
        text("""
        INSERT INTO hatroom_ai.usage AS u(student,day,used) VALUES (:uid,:day,1)
        ON CONFLICT(student,day) DO UPDATE SET used=u.used+1 WHERE u.used < :limit
        RETURNING used"""),
        params,
    )
    if not used:
        raise AppError(429, "ai_limit", "Daily AI limit reached. Resets at midnight Pakistan time.")
    await db.commit()
    next_check = 0.0

    async def publish(delta):
        nonlocal next_check
        now = asyncio.get_running_loop().time()
        if now >= next_check:
            await check_access(db, uid, request.mode)
            await db.commit()
            next_check = now + 3
        await emit(delta)

    async def load_learning():
        evidence = await analytics.snapshot(db, user, request.message)
        await db.commit()  # Release the connection before model generation.
        return evidence

    try:
        answer, skipped = await tutor.run(
            credentials,
            context,
            emit=publish if emit else None,
            load_learning=load_learning
            if request.mode == "general" and not staff and request.message
            else None,
        )
        if skipped:
            # Never overwrite a concurrent key edit or another worker's promotion.
            await db.execute(
                text("""UPDATE hatroom_ai.settings SET ciphertext=:new
                        WHERE ciphertext=:old"""),
                {
                    "new": ".".join(entries[skipped:] + entries[:skipped]),
                    "old": config["ciphertext"],
                },
            )
        await check_access(db, uid, request.mode)
    except (AppError, asyncio.CancelledError) as error:
        if isinstance(error, AppError) and error.status >= 500:
            await db.execute(
                text("UPDATE hatroom_ai.usage SET used=used-1 WHERE student=:uid AND day=:day"),
                params,
            )
        if not request.message and request.mode == "question":
            await db.execute(
                text("DELETE FROM hatroom_ai.explanations WHERE hash=:digest AND lease=:lease"),
                dict(digest=digest, lease=params["lease"]),
            )
        await db.commit()
        raise
    message = request.message or study.LABELS.get(request.action)
    params.update(answer=answer, message=message)
    if message:
        await db.execute(
            text("""INSERT INTO hatroom_ai.turns(student,thread,message,answer)
            VALUES (:uid,:thread,:message,:answer)"""),
            params,
        )
        turns.append(dict(message=message, answer=answer))
    else:
        await db.execute(
            text("""UPDATE hatroom_ai.explanations SET answer=:answer
            WHERE hash=:digest AND lease=:lease"""),
            {**params, "digest": digest},
        )
        explanation = answer
    await db.commit()
    return dict(explanation=explanation, turns=turns[-12:], remaining=limit - used)
