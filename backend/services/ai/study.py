"""Build bounded HatBot reports from the same student-scoped data as each page."""

import json

from core.errors import bad_request, forbidden
from services import lesson_service, plan_service, progress_service

LABELS = {
    "readiness": "Check my readiness",
    "mistakes": "Analyze my mistakes",
    "plan": "Optimize my plan",
    "lesson": "Simplify this lesson",
}

COACH_ACTIONS = {"readiness", "mistakes", "plan"}

INSTRUCTIONS = {
    "readiness": (
        "Report on readiness using subject accuracy, coverage and recent mock scores "
        "(newest first). Pick the most useful strength or gap and mention sample size. "
        "Never predict marks. If evidence is sparse, suggest a baseline quiz or mock."
    ),
    "mistakes": (
        "Analyze the sample of recent unresolved wrong answers. Compare chosen and correct "
        "answers for one example. Frame a possible misconception as a hypothesis and "
        "give a short practice drill. Do not extrapolate sample counts to the whole notebook."
    ),
    "plan": (
        "Suggest one or two schedule changes for the supplied dates, with minutes per task. Prioritize "
        "weak subjects and unfinished work. Keep completed tasks, mock dates and daily time "
        "limits. Make clear the saved plan has not changed."
    ),
    "lesson": (
        "Teach the supplied lesson in simple language. Preserve important definitions and "
        "formulas. Give a short worked example and one self-check question. If the excerpt "
        "is incomplete, say so."
    ),
}


async def snapshot(db, user, request):
    if request.action == "lesson":
        lesson = await lesson_service.lesson(db, user, request.lesson_id)
        if lesson["locked"]:
            raise forbidden("Unlock this lesson before asking HatBot to simplify it.")
        body = json.dumps(lesson["body"], ensure_ascii=False)
        return dict(title=lesson["title"], excerpt=body[:12000], incomplete=len(body) > 12000)

    if request.action == "mistakes":
        notebook = await progress_service.mistakes(db, user, "wrong", None, 1, 15)
        if not notebook["items"]:
            raise bad_request("There are no incorrect answers to review yet.")
        return dict(
            total_wrong=notebook["counts"]["wrong"],
            recent_wrong=[
                dict(
                    subject=item["subject"],
                    question=item["stem"][:450],
                    chosen=(item["options"].get(item["selected"]) or "")[:160],
                    correct=(item["options"].get(item["correct"]) or "")[:160],
                )
                for item in notebook["items"]
            ],
        )

    overview = await progress_service.overview(db, user)
    if request.action == "readiness":
        return {key: overview[key] for key in ("category", "progress", "subjects", "mistakes")}

    plan = await plan_service.current(db, user)
    if not plan["matches_track"] or plan["finished"]:
        raise bad_request("Create a current plan for your track first.")
    return dict(
        category=plan["category"],
        daily_minutes=plan["daily_minutes"],
        exam_date=str(plan["exam_date"]) if plan["exam_date"] else None,
        progress=plan["progress"],
        weak_subjects=overview["weak_subjects"],
        schedule=[
            dict(
                date=str(day["date"]),
                tasks=[
                    {key: task[key] for key in ("title", "minutes", "done", "in_progress")}
                    for task in day["tasks"]
                ],
            )
            for day in plan["schedule"]
            if plan["today"] <= day["day"] < plan["today"] + 7
        ],
    )
