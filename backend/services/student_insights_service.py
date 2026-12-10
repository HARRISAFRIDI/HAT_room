"""Admin view of what students do: chosen test and category, which features they use,
what they practise, how they score, and which part of the app they opened first.

"Features" are the parts of the app a student can choose between. Usage comes from two
sources: activity rows (attempts, finished lessons, flashcard reviews, study plans), which go
back to the first day, and section visits, which record opened pages from 2026-12-10 on.
"""

import uuid
from datetime import UTC, datetime, timedelta

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from core.config import get_settings
from core.errors import not_found
from models import User

# key -> label, in the order the student sidebar lists them.
FEATURES: dict[str, str] = {
    "past_papers": "Past papers",
    "learn": "Learn",
    "practice": "Practice",
    "quizzes": "Quizzes",
    "mocks": "Mock tests",
    "memorize": "Memorize",
    "mistakes": "Mistake notebook",
    "study_plans": "Study plans",
    "essays": "Essays",
}

# Attempt mode -> feature.
MODE_FEATURE_SQL = """
  CASE a.mode
    WHEN 'past_paper' THEN 'past_papers'
    WHEN 'full_mock' THEN 'mocks'
    WHEN 'quiz' THEN 'quizzes'
    WHEN 'essay' THEN 'essays'
    WHEN 'mistakes' THEN 'mistakes'
    ELSE 'practice'
  END
"""

# Every feature event as (user_id, feature, at). Visits to non-feature pages are left out.
_ACTIVITY_SQL = f"""
  SELECT a.user_id, {MODE_FEATURE_SQL} AS feature, a.started_at AS at FROM attempts a
  UNION ALL
  SELECT p.user_id, 'learn', p.completed_at FROM lesson_progress p
  UNION ALL
  SELECT r.user_id, 'memorize', r.last_reviewed_at FROM card_reviews r
  UNION ALL
  SELECT s.user_id, 'study_plans', s.created_at FROM study_plans s
"""
_VISITS_SQL = f"""
  UNION ALL
  SELECT v.user_id, v.area, v.first_at FROM section_visits v
   WHERE v.area IN ({", ".join(f"'{k}'" for k in FEATURES)})
"""

# The section_visits table comes with migration d7f3b9a2e6c1. Until it exists in a database,
# visit tracking is off and the pages use activity rows only (no error, no redeploy needed).
_visits_ready = False


async def _has_visits(db: AsyncSession) -> bool:
    global _visits_ready
    if not _visits_ready:
        _visits_ready = bool(
            (
                await db.execute(text("SELECT to_regclass('public.section_visits') IS NOT NULL"))
            ).scalar()
        )
    return _visits_ready


def _events_sql(visits: bool) -> str:
    return _ACTIVITY_SQL + (_VISITS_SQL if visits else "")


def _pct(a: int | float, b: int | float) -> float:
    return round(a * 100.0 / b, 1) if b else 0.0


# ------------------------------------------------------------------ visits


async def record_visit(db: AsyncSession, user: User, area: str) -> None:
    """Upsert one visit. The client sends each area once per browser session."""
    if not await _has_visits(db):
        return
    await db.execute(
        text(
            """
            INSERT INTO section_visits (user_id, area) VALUES (:uid, :area)
            ON CONFLICT (user_id, area)
            DO UPDATE SET last_at = now(), visits = section_visits.visits + 1
            """
        ),
        {"uid": user.id, "area": area},
    )
    await db.commit()


# ------------------------------------------------------------------ all students


async def summary(db: AsyncSession) -> dict:
    """Charts above the student list: tracks chosen, feature reach, signups, first choice."""
    st = "SELECT id FROM users WHERE role = 'student'"
    EVENTS_SQL = _events_sql(await _has_visits(db))

    async def rows(sql: str):
        return (await db.execute(text(sql))).all()

    head = (
        await db.execute(
            text(
                f"""
                SELECT
                  (SELECT count(*) FROM users WHERE role = 'student') AS students,
                  (SELECT count(*) FROM users WHERE role = 'student'
                     AND created_at > now() - interval '7 days') AS new_7d,
                  (SELECT count(*) FROM users WHERE role = 'student' AND target_exam_id IS NULL) AS no_exam,
                  (SELECT count(DISTINCT ev.user_id) FROM ({EVENTS_SQL}) ev
                     WHERE ev.user_id IN ({st}) AND ev.at > now() - interval '7 days') AS active_7d,
                  (SELECT count(DISTINCT ev.user_id) FROM ({EVENTS_SQL}) ev
                     WHERE ev.user_id IN ({st})) AS engaged
                """
            )
        )
    ).one()
    by_exam = await rows(
        """
        SELECT e.code AS exam, count(u.id) AS count FROM exams e
        LEFT JOIN users u ON u.target_exam_id = e.id AND u.role = 'student'
        GROUP BY e.code, e.sort_order ORDER BY e.sort_order
        """
    )
    by_category = await rows(
        """
        SELECT c.code, c.name, e.code AS exam, count(*) AS count
        FROM users u JOIN categories c ON c.id = u.preferred_category_id JOIN exams e ON e.id = c.exam_id
        WHERE u.role = 'student' GROUP BY c.code, c.name, e.code ORDER BY count(*) DESC, c.code
        """
    )
    features = {
        r.feature: r
        for r in await rows(
            f"""
            SELECT ev.feature, count(DISTINCT ev.user_id) AS students, count(*) AS uses
            FROM ({EVENTS_SQL}) ev WHERE ev.user_id IN ({st}) GROUP BY ev.feature
            """
        )
    }
    first = {
        r.feature: r.count
        for r in await rows(
            f"""
            SELECT feature, count(*) AS count FROM (
              SELECT DISTINCT ON (ev.user_id) ev.user_id, ev.feature
              FROM ({EVENTS_SQL}) ev WHERE ev.user_id IN ({st})
              ORDER BY ev.user_id, ev.at, ev.feature
            ) f GROUP BY feature
            """
        )
    }
    per_day = {
        r.day: r.count
        for r in await rows(
            """
            SELECT (created_at AT TIME ZONE 'Asia/Karachi')::date AS day, count(*) AS count
            FROM users WHERE role = 'student' AND created_at > now() - interval '31 days' GROUP BY 1
            """
        )
    }
    today = (datetime.now(UTC) + timedelta(hours=5)).date()
    return {
        "students": head.students,
        "new_7d": head.new_7d,
        "active_7d": head.active_7d,
        "engaged": head.engaged,
        "by_exam": [r._asdict() for r in by_exam]
        + ([{"exam": "None", "count": head.no_exam}] if head.no_exam else []),
        "by_category": [r._asdict() for r in by_category],
        "features": [
            {
                "key": k,
                "label": label,
                "students": features[k].students if k in features else 0,
                "uses": features[k].uses if k in features else 0,
            }
            for k, label in FEATURES.items()
        ],
        "first_choice": [
            {"key": k, "label": FEATURES[k], "count": first[k]}
            for k in sorted(first, key=lambda k: -first[k])
            if k in FEATURES
        ],
        "signups": [
            {"day": d.isoformat(), "count": per_day.get(d, 0)}
            for d in (today - timedelta(days=i) for i in range(29, -1, -1))
        ],
    }


async def list_students(db: AsyncSession, q: str | None, page: int, page_size: int) -> dict:
    """Student table rows with track, features used, first choice and average score."""
    where = "WHERE (u.full_name ILIKE :like OR u.email ILIKE :like)" if q else ""
    visits = await _has_visits(db)
    EVENTS_SQL = _events_sql(visits)
    last_visit = (
        "(SELECT max(v.last_at) FROM section_visits v WHERE v.user_id = p.id)" if visits else "NULL"
    )
    rows = (
        await db.execute(
            text(
                f"""
                WITH page AS (
                  SELECT u.*, count(*) OVER () AS total FROM users u {where}
                  ORDER BY u.created_at DESC OFFSET :off LIMIT :lim
                ),
                ev AS (SELECT e.* FROM ({EVENTS_SQL}) e WHERE e.user_id IN (SELECT id FROM page))
                SELECT p.id, p.full_name, p.email, p.phone, p.city, p.role, p.is_active,
                  p.created_at, p.last_login_at, p.total,
                  ex.code AS exam, c.code AS category, c.name AS category_name,
                  (SELECT count(*) FROM attempts a WHERE a.user_id = p.id) AS attempts,
                  (SELECT round(avg(r.accuracy)::numeric, 1) FROM results r
                     JOIN attempts a ON a.id = r.attempt_id
                     WHERE a.user_id = p.id AND a.status = 'submitted') AS avg_accuracy,
                  (SELECT array_agg(DISTINCT ev.feature) FROM ev WHERE ev.user_id = p.id) AS features,
                  (SELECT ev.feature FROM ev WHERE ev.user_id = p.id
                     ORDER BY ev.at, ev.feature LIMIT 1) AS first_feature,
                  greatest(p.last_login_at,
                    (SELECT max(ev.at) FROM ev WHERE ev.user_id = p.id),
                    {last_visit}) AS last_active_at
                FROM page p
                LEFT JOIN exams ex ON ex.id = p.target_exam_id
                LEFT JOIN categories c ON c.id = p.preferred_category_id
                ORDER BY p.created_at DESC
                """
            ),
            {
                "off": (page - 1) * page_size,
                "lim": page_size,
                **({"like": f"%{q.strip()}%"} if q else {}),
            },
        )
    ).all()
    settings = get_settings()
    order = list(FEATURES)
    return {
        "items": [
            {
                **{
                    k: v
                    for k, v in r._asdict().items()
                    if k not in ("total", "features", "avg_accuracy")
                },
                "avg_accuracy": float(r.avg_accuracy) if r.avg_accuracy is not None else None,
                "features": sorted(
                    (f for f in (r.features or []) if f in FEATURES), key=order.index
                ),
                "is_super_admin": settings.is_super_admin(r.role, r.email),
            }
            for r in rows
        ],
        "total": rows[0].total if rows else 0,
        "page": page,
        "page_size": page_size,
    }


# ------------------------------------------------------------------ one student


async def student_detail(db: AsyncSession, uid: uuid.UUID) -> dict:
    user = await db.get(User, uid)
    if user is None:
        raise not_found("Student")
    p = {"uid": uid}
    has_visits = await _has_visits(db)
    EVENTS_SQL = _events_sql(has_visits)

    head = (
        await db.execute(
            text(
                """
                SELECT ex.code AS exam, ex.name AS exam_name, c.code AS category, c.name AS category_name,
                  (SELECT count(*) FROM attempts a WHERE a.user_id = :uid) AS attempts,
                  (SELECT count(*) FROM attempts a WHERE a.user_id = :uid AND a.status = 'submitted') AS submitted,
                  (SELECT count(*) FROM attempt_questions q JOIN attempts a ON a.id = q.attempt_id
                     WHERE a.user_id = :uid AND q.selected_option IS NOT NULL) AS answered,
                  (SELECT count(*) FROM attempt_questions q JOIN attempts a ON a.id = q.attempt_id
                     WHERE a.user_id = :uid AND q.is_correct) AS correct,
                  (SELECT coalesce(sum(r.time_used_sec), 0) FROM results r JOIN attempts a ON a.id = r.attempt_id
                     WHERE a.user_id = :uid) AS time_sec,
                  (SELECT round(avg(r.accuracy)::numeric, 1) FROM results r JOIN attempts a ON a.id = r.attempt_id
                     WHERE a.user_id = :uid AND a.status = 'submitted') AS avg_accuracy,
                  (SELECT count(*) FROM lesson_progress l WHERE l.user_id = :uid) AS lessons,
                  (SELECT count(*) FROM card_reviews r WHERE r.user_id = :uid) AS cards,
                  (SELECT coalesce(sum(r.reps), 0) FROM card_reviews r WHERE r.user_id = :uid) AS card_reps,
                  (SELECT count(*) FROM bookmarks b WHERE b.user_id = :uid) AS bookmarks
                FROM users u
                LEFT JOIN exams ex ON ex.id = u.target_exam_id
                LEFT JOIN categories c ON c.id = u.preferred_category_id
                WHERE u.id = :uid
                """
            ),
            p,
        )
    ).one()

    usage = (
        await db.execute(
            text(
                f"""
                SELECT ev.feature, count(*) AS uses, min(ev.at) AS first_at, max(ev.at) AS last_at
                FROM ({EVENTS_SQL}) ev WHERE ev.user_id = :uid GROUP BY ev.feature
                """
            ),
            p,
        )
    ).all()
    # Counts of real work per feature (visits do not count as uses).
    work = {
        r.feature: r.n
        for r in (
            await db.execute(
                text(
                    f"""
                    SELECT {MODE_FEATURE_SQL} AS feature, count(*) AS n FROM attempts a
                    WHERE a.user_id = :uid GROUP BY 1
                    UNION ALL SELECT 'learn', count(*) FROM lesson_progress WHERE user_id = :uid
                    UNION ALL SELECT 'memorize', count(*) FROM card_reviews WHERE user_id = :uid
                    UNION ALL SELECT 'study_plans', count(*) FROM study_plans WHERE user_id = :uid
                    """
                ),
                p,
            )
        ).all()
    }
    visits = (
        {
            v.area: v
            for v in (
                await db.execute(
                    text(
                        "SELECT area, first_at, last_at, visits FROM section_visits WHERE user_id = :uid"
                    ),
                    p,
                )
            ).all()
        }
        if has_visits
        else {}
    )
    used = {r.feature: r for r in usage}
    features = [
        {
            "key": k,
            "label": label,
            "count": work.get(k, 0),
            "visits": visits[k].visits if k in visits else 0,
            "first_at": used[k].first_at if k in used else None,
            "last_at": used[k].last_at if k in used else None,
        }
        for k, label in FEATURES.items()
    ]
    journey = sorted(
        (
            {"key": f["key"], "label": f["label"], "at": f["first_at"]}
            for f in features
            if f["first_at"]
        ),
        key=lambda j: j["at"],
    )

    subjects = (
        await db.execute(
            text(
                """
                SELECT s.name AS subject, count(*) FILTER (WHERE q.selected_option IS NOT NULL) AS answered,
                  count(*) FILTER (WHERE q.is_correct) AS correct
                FROM attempt_questions q JOIN attempts a ON a.id = q.attempt_id
                JOIN subjects s ON s.id = q.subject_id
                WHERE a.user_id = :uid AND a.status = 'submitted'
                GROUP BY s.name, s.sort_order HAVING count(*) FILTER (WHERE q.selected_option IS NOT NULL) > 0
                ORDER BY s.sort_order
                """
            ),
            p,
        )
    ).all()

    topics = (
        await db.execute(
            text(
                """
                SELECT t.name AS topic, s.name AS subject, count(*) AS answered,
                  count(*) FILTER (WHERE q.is_correct) AS correct
                FROM attempt_questions q JOIN attempts a ON a.id = q.attempt_id
                JOIN questions qq ON qq.id = q.question_id
                JOIN topics t ON t.id = qq.topic_id JOIN subjects s ON s.id = t.subject_id
                WHERE a.user_id = :uid AND q.selected_option IS NOT NULL
                GROUP BY t.name, s.name ORDER BY count(*) DESC, t.name LIMIT 8
                """
            ),
            p,
        )
    ).all()

    categories = (
        await db.execute(
            text(
                """
                SELECT c.code, c.name, e.code AS exam, count(*) AS attempts
                FROM attempts a JOIN categories c ON c.id = a.category_id JOIN exams e ON e.id = c.exam_id
                WHERE a.user_id = :uid GROUP BY c.code, c.name, e.code ORDER BY count(*) DESC
                """
            ),
            p,
        )
    ).all()

    scores = (
        await db.execute(
            text(
                f"""
                SELECT * FROM (
                  SELECT a.id, a.title, {MODE_FEATURE_SQL} AS feature, a.submitted_at AS at,
                    r.accuracy, r.score, r.total_marks, r.correct, r.incorrect, r.unanswered
                  FROM attempts a JOIN results r ON r.attempt_id = a.id
                  WHERE a.user_id = :uid AND a.status = 'submitted' AND a.mode <> 'essay'
                  ORDER BY a.submitted_at DESC LIMIT 30
                ) t ORDER BY at
                """
            ),
            p,
        )
    ).all()

    today = (datetime.now(UTC) + timedelta(hours=5)).date()
    activity = {
        r.day.isoformat(): r
        for r in (
            await db.execute(
                text(
                    """
                    SELECT d AS day, sum(answered)::int AS answered, sum(sessions)::int AS sessions FROM (
                      SELECT (q.answered_at AT TIME ZONE 'Asia/Karachi')::date AS d, count(*) AS answered, 0 AS sessions
                      FROM attempt_questions q JOIN attempts a ON a.id = q.attempt_id
                      WHERE a.user_id = :uid AND q.answered_at > now() - interval '31 days' GROUP BY 1
                      UNION ALL
                      SELECT (a.started_at AT TIME ZONE 'Asia/Karachi')::date, 0, count(*)
                      FROM attempts a WHERE a.user_id = :uid AND a.started_at > now() - interval '31 days' GROUP BY 1
                    ) x GROUP BY d
                    """
                ),
                p,
            )
        ).all()
    }

    recent = (
        await db.execute(
            text(
                f"""
                SELECT a.id, a.title, {MODE_FEATURE_SQL} AS feature, a.status, a.started_at,
                  a.submitted_at, a.question_count, r.accuracy, r.score, r.total_marks
                FROM attempts a LEFT JOIN results r ON r.attempt_id = a.id
                WHERE a.user_id = :uid ORDER BY a.started_at DESC LIMIT 12
                """
            ),
            p,
        )
    ).all()

    plan = (
        await db.execute(
            text(
                """
                SELECT sp.kind, sp.days, sp.start_date, sp.exam_date, sp.daily_minutes, sp.status,
                  (SELECT count(*) FROM study_plan_tasks t WHERE t.plan_id = sp.id) AS tasks,
                  (SELECT count(*) FROM study_plan_tasks t WHERE t.plan_id = sp.id AND t.done_at IS NOT NULL) AS done
                FROM study_plans sp WHERE sp.user_id = :uid
                ORDER BY (sp.status = 'active') DESC, sp.created_at DESC LIMIT 1
                """
            ),
            p,
        )
    ).one_or_none()

    last_active = max(
        [d for d in [user.last_login_at, *(f["last_at"] for f in features)] if d is not None]
        + [v.last_at for v in visits.values()],
        default=None,
    )
    return {
        "student": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "phone": user.phone,
            "city": user.city,
            "role": user.role,
            "is_active": user.is_active,
            "is_super_admin": get_settings().is_super_admin(user.role, user.email),
            "daily_goal": user.daily_goal,
            "created_at": user.created_at,
            "last_login_at": user.last_login_at,
            "last_active_at": last_active,
            "google_linked": user.google_sub is not None,
            "exam": head.exam,
            "exam_name": head.exam_name,
            "category": head.category,
            "category_name": head.category_name,
        },
        "totals": {
            "attempts": head.attempts,
            "submitted": head.submitted,
            "answered": head.answered,
            "correct": head.correct,
            "accuracy": _pct(head.correct, head.answered),
            "avg_score": float(head.avg_accuracy) if head.avg_accuracy is not None else None,
            "time_min": round(head.time_sec / 60),
            "lessons": head.lessons,
            "cards": head.cards,
            "card_reps": head.card_reps,
            "bookmarks": head.bookmarks,
        },
        "features": features,
        "journey": journey,
        "visits_tracked": bool(visits),
        "pages": [
            {"area": a, "first_at": v.first_at, "last_at": v.last_at, "visits": v.visits}
            for a, v in sorted(visits.items(), key=lambda kv: kv[1].first_at)
        ],
        "categories": [r._asdict() for r in categories],
        "subjects": [{**r._asdict(), "accuracy": _pct(r.correct, r.answered)} for r in subjects],
        "topics": [{**r._asdict(), "accuracy": _pct(r.correct, r.answered)} for r in topics],
        "scores": [r._asdict() for r in scores],
        "activity": [
            {
                "day": d.isoformat(),
                "answered": activity[d.isoformat()].answered if d.isoformat() in activity else 0,
                "sessions": activity[d.isoformat()].sessions if d.isoformat() in activity else 0,
            }
            for d in (today - timedelta(days=i) for i in range(29, -1, -1))
        ],
        "recent": [r._asdict() for r in recent],
        "plan": plan._asdict() if plan else None,
    }
