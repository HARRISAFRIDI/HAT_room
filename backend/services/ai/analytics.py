"""Live, read-only learning evidence for personal HatBot replies."""

from datetime import datetime

from sqlalchemy import text

from core.errors import AppError
from services import plan_service, progress_service
from services.progress_service import PKT, WEAK_MIN_ANSWERED

# Match dashboard eligibility, including checked practice before submission.
# Map shared subjects to the student's current blueprint in Python.
_BREAKDOWN = text("""
    WITH answers AS (
        SELECT aq.subject_id, q.topic_id, a.mode, aq.selected_option IS NOT NULL AS answered,
               aq.selected_option = q.correct_option AS correct,
               (coalesce(aq.answered_at, a.submitted_at, a.started_at)
                   AT TIME ZONE 'Asia/Karachi')::date AS day,
               count(*) FILTER (WHERE aq.selected_option <> q.correct_option)
                   OVER (PARTITION BY aq.question_id) AS misses,
               aq.question_id
        FROM attempts a
        JOIN attempt_questions aq ON aq.attempt_id = a.id
        JOIN questions q ON q.id = aq.question_id
        WHERE a.user_id = :uid AND (a.status = 'submitted' OR aq.is_checked)
          AND aq.subject_id = ANY(CAST(:sids AS int[]))
    )
    SELECT answers.subject_id, t.name AS topic, mode,
           CASE WHEN day > CAST(:today AS date) - 7 THEN 'last_7_days'
                WHEN day > CAST(:today AS date) - 14 THEN 'previous_7_days'
                ELSE 'older' END AS period,
           count(*) FILTER (WHERE answered) AS answered,
           count(*) FILTER (WHERE correct) AS correct,
           count(*) FILTER (WHERE NOT answered) AS skipped,
           count(DISTINCT question_id) FILTER (WHERE misses >= 2) AS repeated
    FROM answers LEFT JOIN topics t ON t.id = answers.topic_id
    GROUP BY GROUPING SETS ((answers.subject_id, t.name), (mode), (period), ())
""")

_RESULTS = text("""
    SELECT * FROM (
    SELECT a.mode, a.submitted_at, r.score, r.total_marks, r.time_used_sec,
           r.correct + r.incorrect AS answered,
           count(*) OVER w AS sessions,
           sum(r.time_used_sec) OVER w AS elapsed,
           sum(r.correct + r.incorrect) OVER w AS responses,
           row_number() OVER (PARTITION BY a.mode ORDER BY a.submitted_at DESC) AS rank
    FROM attempts a JOIN results r ON r.attempt_id = a.id
    WHERE a.user_id = :uid AND a.status = 'submitted' AND a.category_id = :category
      AND a.mode <> 'essay'
    WINDOW w AS (PARTITION BY a.mode)
    ) ranked WHERE rank <= 5 ORDER BY rank
""")


def stats(answered, correct):
    return dict(
        answered=answered,
        correct=correct,
        wrong=answered - correct,
        accuracy=round(100 * correct / answered, 1) if answered else None,
    )


def extremes(rows):
    eligible = [r for r in rows if r["answered"] >= WEAK_MIN_ANSWERED]
    if not eligible:
        return {}
    ordered = sorted(eligible, key=lambda r: r["correct"] / r["answered"])

    def names(edge):
        return [
            r["name"]
            for r in ordered
            if r["correct"] * edge["answered"] == edge["correct"] * r["answered"]
        ][:5]

    return dict(lowest=names(ordered[0]), highest=names(ordered[-1]), eligible=len(ordered))


async def snapshot(db, user, message):
    if not user.preferred_category_id:
        return {"status": "Choose an exam category first."}
    overview = await progress_service.overview(db, user)
    subjects = overview["subjects"]
    by_id = {s["id"]: s for s in subjects}
    today = datetime.now(PKT).date()
    params = dict(uid=user.id, sids=list(by_id), today=today, category=user.preferred_category_id)
    sections = {}
    for s in subjects:
        section = sections.setdefault(s["section"], dict(name=s["section"], answered=0, correct=0))
        for key in ("answered", "correct"):
            section[key] += s[key]
        if not s["answered"]:
            s["accuracy"] = None
    for section in sections.values():
        section.update(stats(section["answered"], section["correct"]))

    topics, modes, trend = [], {}, {}
    untagged = 0
    overall = {}
    for row in (await db.execute(_BREAKDOWN, params)).mappings():
        counts = dict(**stats(row.answered, row.correct), skipped=row.skipped)
        if row.subject_id is not None:
            if not row.topic:
                untagged += row.answered
            if row.topic and row.answered:
                name = by_id[row.subject_id]["name"] + " / " + row.topic
                topics.append(dict(name=name, repeated_misses=row.repeated, **counts))
        elif row.mode:
            modes[row.mode] = counts
        elif row.period:
            if row.period != "older":
                trend[row.period] = counts
        else:
            overall = dict(**counts, repeated_questions_missed_twice_or_more=row.repeated)

    if all(
        trend.get(key, {}).get("answered", 0) >= WEAK_MIN_ANSWERED
        for key in ("last_7_days", "previous_7_days")
    ):
        trend["change_percentage_points"] = round(
            trend["last_7_days"]["accuracy"] - trend["previous_7_days"]["accuracy"], 1
        )
    rankings = dict(
        subjects=extremes(subjects), sections=extremes(sections.values()), topics=extremes(topics)
    )
    # Preserve the extremes and explicitly requested topics even for large banks.
    priority = {name for key in ("highest", "lowest") for name in rankings["topics"].get(key, [])}
    topics.sort(
        key=lambda t: (
            t["name"] not in priority,
            t["name"].split(" / ")[-1].casefold() not in message.casefold(),
            -t["repeated_misses"],
            -t["answered"],
            t["name"],
        )
    )
    results = {}
    rows = await db.execute(_RESULTS, params)
    for r in rows.mappings():
        mode = results.setdefault(
            r.mode,
            dict(
                sessions=r.sessions,
                elapsed_seconds_per_answer=round(r.elapsed / r.responses, 1)
                if r.responses
                else None,
                latest=[],
            ),
        )
        mode["latest"].append(
            dict(
                date=str(r.submitted_at.astimezone(PKT).date()),
                score=r.score,
                total=r.total_marks,
                seconds=r.time_used_sec,
                answered=r.answered,
            )
        )

    try:
        plan = await plan_service.current(db, user)
    except AppError as exc:
        if exc.status != 404:
            raise
        plan = None
    active = None
    if plan and plan["matches_track"] and not plan["finished"]:
        active = dict(
            progress=plan["progress"],
            daily_minutes=plan["daily_minutes"],
            exam_date=str(plan["exam_date"]) if plan["exam_date"] else None,
            today=[
                dict(title=t["title"], minutes=t["minutes"], done=t["done"])
                for day in plan["schedule"]
                if day["day"] == plan["today"]
                for t in day["tasks"]
            ],
        )
    return dict(
        category=overview["category"],
        today_pkt=str(today),
        overall=overall,
        subjects=subjects,
        sections=list(sections.values()),
        topics=topics[:24],
        answers_without_topic=untagged,
        topics_omitted=max(0, len(topics) - 24),
        rankings=rankings,
        minimum_answers=WEAK_MIN_ANSWERED,
        by_mode=modes,
        trend=trend,
        current_category_results=results,
        notebook=overview["mistakes"],
        goals=overview["goals"],
        streak_days=overview["streak"]["current"],
        active_plan=active,
    )
