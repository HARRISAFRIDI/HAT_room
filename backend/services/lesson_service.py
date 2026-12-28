"""Learn: lessons imported from DOCX/TXT (admin) and read by students."""

from datetime import UTC, datetime

from sqlalchemy import delete, func, select, text
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.ext.asyncio import AsyncSession

from core.config import get_settings
from core.errors import bad_request, not_found
from models import Lesson, LessonProgress, User
from schemas.learn import LessonPatch
from services import book_service, lesson_parser, premium_service, subject_detect
from services.audit import audit
from services.import_service import _allowed_subjects, _resolve_subject
from services.memorize_service import _scope
from services.taxonomy import Taxonomy, get_taxonomy

GENERAL = "General tips & strategy"


def _subject_name(t: Taxonomy, sid: int | None) -> str | None:
    return t.subjects.get(sid, {}).get("name") if sid else None


# ------------------------------------------------------------------ admin


async def import_file(
    db: AsyncSession,
    admin: User,
    *,
    filename: str,
    data: bytes,
    exam: str | None,
    category: str | None,
    subject: str | None,
    title: str | None,
    dry_run: bool,
    publish: bool = False,
) -> dict:
    t = await get_taxonomy(db)
    cat = t.category(category) if category else None
    exam_obj = t.exams[cat["exam_id"]] if cat else (t.exam_by_code.get(exam.upper()) if exam else None)
    if exam and exam_obj is None:
        raise not_found("Exam")
    allowed = _allowed_subjects(t, exam_obj["id"] if exam_obj else None, cat)
    forced = None
    if subject:
        forced = _resolve_subject(t, subject)
        if forced is None:
            raise bad_request(f"Unknown subject '{subject}'.")

    default_title = (title or "").strip() or filename.rsplit(".", 1)[0].replace("_", " ").strip() or "Lesson"
    lessons = lesson_parser.parse(lesson_parser.extract_lines(filename, data), default_title)
    if title and len(lessons) == 1:
        lessons[0]["title"] = title.strip()[:200]

    warnings: list[str] = []
    for les in lessons:
        sid = forced
        auto = False
        if sid is None and les["subject"]:
            sid = _resolve_subject(t, les["subject"])
            if sid is None:
                warnings.append(f"'{les['title']}': unknown subject '{les['subject']}', saved as general.")
        if sid is None and not les["subject"] and allowed:
            blob = " ".join(
                b.get("text", "") if b["t"] not in ("ul", "ol") else " ".join(b["items"]) for b in les["body"]
            )
            sid = subject_detect.classify(les["title"] + " " + blob, allowed)
            auto = sid is not None
        les["subject_id"] = sid
        les["auto"] = auto

    preview = [
        {
            "title": les["title"],
            "subject": _subject_name(t, les["subject_id"]) or GENERAL,
            "auto": les["auto"],
            "summary": les["summary"],
            "minutes": les["minutes"],
            "blocks": len(les["body"]),
            "kinds": sorted({b.get("kind", b["t"]) for b in les["body"]}),
            "body": les["body"][:6],
        }
        for les in lessons
    ]
    out = {"lessons": len(lessons), "preview": preview, "warnings": warnings, "created": [], "inserted": 0}
    if dry_run:
        return out

    now = datetime.now(UTC)
    base = (await db.scalar(select(func.coalesce(func.max(Lesson.sort_order), 0)))) or 0
    rows = [
        Lesson(
            exam_id=exam_obj["id"] if exam_obj else None,
            category_id=cat["id"] if cat else None,
            subject_id=les["subject_id"],
            title=les["title"],
            summary=les["summary"],
            body=les["body"],
            minutes=les["minutes"],
            sort_order=min(base + i, 32000),
            source_name=filename[:255],
            created_by=admin.id,
            status="published" if publish else "draft",
            published_at=now if publish else None,
        )
        for i, les in enumerate(lessons, start=1)
    ]
    db.add_all(rows)
    await db.flush()
    audit(db, admin, "lesson.import", "lesson", rows[0].id, {"lessons": len(rows), "file": filename})
    await db.commit()
    out.update(created=[r.id for r in rows], inserted=len(rows), published=publish)
    return out


def _admin_row(t: Taxonomy, les: Lesson, with_body: bool = False) -> dict:
    d = {
        "id": les.id,
        "title": les.title,
        "summary": les.summary,
        "exam": t.exams[les.exam_id]["code"] if les.exam_id in t.exams else None,
        "category": t.categories[les.category_id]["code"] if les.category_id in t.categories else None,
        "category_name": t.categories[les.category_id]["name"] if les.category_id in t.categories else None,
        "subject_id": les.subject_id,
        "subject": _subject_name(t, les.subject_id),
        "minutes": les.minutes,
        "status": les.status,
        "sort_order": les.sort_order,
        "blocks": len(les.body or []),
        "source_name": les.source_name,
        "updated_at": les.updated_at,
    }
    if with_body:
        d["body"] = les.body
    return d


async def admin_list(db: AsyncSession) -> list[dict]:
    t = await get_taxonomy(db)
    rows = (await db.execute(select(Lesson).order_by(Lesson.sort_order, Lesson.id).limit(500))).scalars()
    return [_admin_row(t, r) for r in rows]


async def admin_get(db: AsyncSession, lid: int) -> dict:
    les = await db.get(Lesson, lid)
    if les is None:
        raise not_found("Lesson")
    return _admin_row(await get_taxonomy(db), les, with_body=True)


async def admin_patch(db: AsyncSession, admin: User, lid: int, data: LessonPatch) -> None:
    t = await get_taxonomy(db)
    les = await db.get(Lesson, lid)
    if les is None:
        raise not_found("Lesson")
    changes = data.model_dump(exclude_unset=True)
    if "exam" in changes:
        code = changes.pop("exam")
        if code and code not in t.exam_by_code:
            raise not_found("Exam")
        les.exam_id = t.exam_by_code[code]["id"] if code else None
    if "category" in changes:
        code = changes.pop("category")
        if code:
            cat = t.category(code)
            les.category_id = cat["id"]
            les.exam_id = cat["exam_id"]
        else:
            les.category_id = None
    if "subject_id" in changes and changes["subject_id"] is not None and changes["subject_id"] not in t.subjects:
        raise not_found("Subject")
    for k, v in changes.items():
        setattr(les, k, v)
    if changes.get("status") == "published" and les.published_at is None:
        les.published_at = datetime.now(UTC)
    audit(db, admin, "lesson.update", "lesson", lid, {k: v for k, v in changes.items() if k != "body"})
    await db.commit()


async def admin_bulk_publish(db: AsyncSession, admin: User, ids: list[int]) -> int:
    rows = (await db.execute(select(Lesson).where(Lesson.id.in_(ids)))).scalars().all()
    now = datetime.now(UTC)
    for r in rows:
        r.status = "published"
        r.published_at = r.published_at or now
    audit(db, admin, "lesson.publish", "lesson", ids[0] if ids else 0, {"count": len(rows)})
    await db.commit()
    return len(rows)


async def admin_delete(db: AsyncSession, admin: User, lid: int) -> None:
    if await db.get(Lesson, lid) is None:
        raise not_found("Lesson")
    await db.execute(delete(Lesson).where(Lesson.id == lid))
    audit(db, admin, "lesson.delete", "lesson", lid)
    await db.commit()


# ------------------------------------------------------------------ students

_VISIBLE = """
  l.status = 'published'
  AND (l.category_id IS NULL OR l.category_id = :cat_id)
  AND (l.exam_id IS NULL OR l.exam_id = :exam_id)
  AND (l.subject_id IS NULL OR cardinality(CAST(:sids AS int[])) = 0
       OR l.subject_id = ANY(CAST(:sids AS int[])))
"""


async def home(db: AsyncSession, user: User) -> dict:
    t = await get_taxonomy(db)
    exam_id, sids = _scope(t, user)
    rows = (
        await db.execute(
            text(
                f"""
                SELECT l.id, l.title, l.summary, l.minutes, l.subject_id,
                       (p.lesson_id IS NOT NULL) AS done,
                       jsonb_path_query_array(l.body, '$[*] ? (@.t == "h").text') AS topics
                FROM lessons l
                LEFT JOIN lesson_progress p ON p.lesson_id = l.id AND p.user_id = :uid
                WHERE {_VISIBLE}
                ORDER BY l.sort_order, l.id
                """
            ),
            {"uid": user.id, "exam_id": exam_id, "sids": sids, "cat_id": user.preferred_category_id},
        )
    ).mappings().all()
    premium = await premium_service.has_access(db, user)
    free = get_settings().free_lessons_per_subject
    groups: dict[int | None, list[dict]] = {}
    for r in rows:
        group = groups.setdefault(r["subject_id"], [])
        group.append(
            {k: r[k] for k in ("id", "title", "summary", "minutes", "done", "topics")}
            | {"locked": not premium and len(group) >= free}
        )
    order = [*sids, *[k for k in groups if k is not None and k not in sids]]
    subjects = [
        {
            "id": sid,
            "name": t.subjects[sid]["name"],
            "slug": t.subjects[sid]["slug"],
            "lessons": groups.get(sid, []),
            "total": len(groups.get(sid, [])),
            "done": sum(1 for x in groups.get(sid, []) if x["done"]),
        }
        for sid in dict.fromkeys(order)
        if sid in t.subjects
    ]
    general = groups.get(None, [])
    if general:
        subjects.append(
            {"id": None, "name": GENERAL, "slug": "general", "lessons": general,
             "total": len(general), "done": sum(1 for x in general if x["done"])}
        )
    nxt = next(
        (les for s in subjects for les in s["lessons"] if not les["done"] and not les["locked"]),
        None,
    )
    return {
        "subjects": subjects,
        "totals": {"lessons": len(rows), "done": sum(1 for r in rows if r["done"])},
        "next": nxt,
        "premium": premium,
        "free_lessons_per_subject": free,
        "books": await book_service.books_for(db, user),
    }


async def lesson(db: AsyncSession, user: User, lid: int) -> dict:
    t = await get_taxonomy(db)
    exam_id, sids = _scope(t, user)
    row = (
        await db.execute(
            text(
                f"""
                SELECT l.id, l.title, l.summary, l.minutes, l.subject_id, l.body,
                       (p.lesson_id IS NOT NULL) AS done
                FROM lessons l
                LEFT JOIN lesson_progress p ON p.lesson_id = l.id AND p.user_id = :uid
                WHERE l.id = :id AND {_VISIBLE}
                """
            ),
            {
                "uid": user.id,
                "id": lid,
                "exam_id": exam_id,
                "sids": sids,
                "cat_id": user.preferred_category_id,
            },
        )
    ).mappings().first()
    if row is None:
        raise not_found("Lesson")
    siblings = (
        await db.execute(
            text(
                f"""
                SELECT l.id, l.title, (p.lesson_id IS NOT NULL) AS done
                FROM lessons l
                LEFT JOIN lesson_progress p ON p.lesson_id = l.id AND p.user_id = :uid
                WHERE {_VISIBLE} AND l.subject_id IS NOT DISTINCT FROM :sid
                ORDER BY l.sort_order, l.id
                """
            ),
            {
                "uid": user.id,
                "exam_id": exam_id,
                "sids": sids,
                "sid": row["subject_id"],
                "cat_id": user.preferred_category_id,
            },
        )
    ).all()
    ids = [s.id for s in siblings]
    i = ids.index(lid) if lid in ids else -1
    prev = siblings[i - 1] if i > 0 else None
    nxt = siblings[i + 1] if 0 <= i < len(ids) - 1 else None
    # Free plan: the first few lessons of each subject. A locked lesson shows its title,
    # summary and topic list, never its body.
    locked = (
        i >= get_settings().free_lessons_per_subject
        and not await premium_service.has_access(db, user)
    )
    body = row["body"]
    return {
        **{k: row[k] for k in ("id", "title", "summary", "minutes", "done")},
        "body": [b for b in body if b.get("t") == "h"] if locked else body,
        "locked": locked,
        "subject": {
            "id": row["subject_id"],
            "name": _subject_name(t, row["subject_id"]) or GENERAL,
            "slug": t.subjects[row["subject_id"]]["slug"] if row["subject_id"] in t.subjects else None,
        },
        "position": i + 1,
        "count": len(ids),
        # Lessons of this subject the student has finished (practice covers all of them).
        "subject_done": sum(1 for x in siblings if x.done),
        "prev": {"id": prev.id, "title": prev.title} if prev else None,
        "next": {"id": nxt.id, "title": nxt.title} if nxt else None,
    }


async def set_done(db: AsyncSession, user: User, lid: int, done: bool) -> None:
    if (await lesson(db, user, lid))["locked"]:  # visibility + premium check
        raise await premium_service.premium_required(
            db, "lesson", "This lesson is part of Premium."
        )
    if done:
        await db.execute(
            pg_insert(LessonProgress)
            .values(user_id=user.id, lesson_id=lid)
            .on_conflict_do_nothing()
        )
    else:
        await db.execute(
            delete(LessonProgress).where(LessonProgress.user_id == user.id, LessonProgress.lesson_id == lid)
        )
    await db.commit()
