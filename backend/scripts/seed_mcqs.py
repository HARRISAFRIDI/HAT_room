"""Publish one subject's written questions (content/mcqs) and its new lessons, USAT only.

    python -m scripts.seed_mcqs accounting            # show what would change, save nothing
    python -m scripts.seed_mcqs accounting --apply    # publish

A question is saved under exam = USAT and that one subject, so only the categories whose
blueprint has the subject can show it. Questions already in the bank are skipped, which makes
a second run safe. Nothing that exists is edited. To undo: import_batch = 'mcq-<subject>'.
"""

import argparse
import asyncio

from sqlalchemy import text

from content.mcqs import load, norm
from content.usat import EXAM, SOURCE, all_lessons
from scripts.seed_lessons import UPSERT, _params


async def run(conn, subject: str) -> dict:
    exam_id = (await conn.execute(text("SELECT id FROM exams WHERE code = :c"), {"c": EXAM})).scalar_one()
    sid = (await conn.execute(text("SELECT id FROM subjects WHERE slug = :s"), {"s": subject})).scalar_one()
    topics = dict(
        (await conn.execute(text("SELECT name, id FROM topics WHERE subject_id = :s"), {"s": sid})).tuples().all()
    )
    have = {
        norm(s)
        for s in (
            await conn.execute(
                text("SELECT stem FROM questions WHERE exam_id = :e AND subject_id = :s"), {"e": exam_id, "s": sid}
            )
        ).scalars()
    }
    items = load(subject)
    if missing := {q["topic"] for q in items} - topics.keys():
        raise SystemExit(f"These topics do not belong to {subject}: {sorted(missing)}")
    new = [
        {**q, "topic": topics[q["topic"]], "e": exam_id, "s": sid, "batch": f"mcq-{subject}"[:40]}
        for q in items
        if norm(q["stem"]) not in have
    ]
    if new:
        await conn.execute(
            text(
                "INSERT INTO questions (exam_id, subject_id, topic_id, stem, option_a, option_b, option_c,"
                " option_d, correct_option, explanation, difficulty, status, source, import_batch, published_at)"
                " VALUES (:e, :s, :topic, :stem, :a, :b, :c, :d, :correct, :explanation, :difficulty,"
                " 'published', 'HATroom practice set', :batch, now())"
            ),
            new,
        )
    # Only lessons that are not there yet: an admin's edits to older lessons are never replaced.
    old = set(
        (await conn.execute(text("SELECT title FROM lessons WHERE source_name = :s"), {"s": SOURCE})).scalars()
    )
    lessons = [les for les in all_lessons() if les["subject"] == subject and les["title"] not in old]

    class Pack:
        pass

    Pack.EXAM, Pack.SOURCE = EXAM, SOURCE
    for les in lessons:
        await conn.execute(text(UPSERT), _params(Pack, les))
    total = (
        await conn.execute(
            text("SELECT count(*) FROM questions WHERE exam_id = :e AND subject_id = :s AND status = 'published'"),
            {"e": exam_id, "s": sid},
        )
    ).scalar_one()
    return {"written": len(items), "added": len(new), "lessons added": [x["title"] for x in lessons], "published now": total}


async def _main(subject: str, apply: bool) -> None:
    from core.config import get_settings
    from db.session import build_engine

    s = get_settings()
    engine = build_engine(s.database_url_migrations or s.database_url, pool_size=0)
    async with engine.connect() as conn:
        tx = await conn.begin()
        print(await run(conn, subject))
        await (tx.commit() if apply else tx.rollback())
    await engine.dispose()
    print("Published." if apply else "Trial run only: nothing was saved. Add --apply to publish.")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("subject")
    ap.add_argument("--apply", action="store_true")
    a = ap.parse_args()
    asyncio.run(_main(a.subject, a.apply))
