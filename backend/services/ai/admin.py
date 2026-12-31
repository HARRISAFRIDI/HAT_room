"""Bounded, read-only admin context. Never send user records, keys or private messages."""

import re

from sqlalchemy import text

from services.mock_quality import USAT_TOPICS, inspect
from services.taxonomy import get_taxonomy


async def snapshot(db, message):
    t = await get_taxonomy(db)
    counts = (
        await db.execute(
            text("""
        SELECT e.code, s.slug, count(*) AS published, count(*)-count(q.topic_id) AS untagged
        FROM questions q JOIN exams e ON e.id=q.exam_id JOIN subjects s ON s.id=q.subject_id
        WHERE q.status='published' GROUP BY e.code,s.slug ORDER BY e.code,s.slug
    """)
        )
    ).mappings()
    result = dict(
        bank=[dict(r) for r in counts],
        usat_topics=USAT_TOPICS,
        blueprints={
            cat["code"]: {
                t.subjects[r["subject_id"]]["slug"]: r["mcq_count"] for r in t.blueprint(cat["id"])
            }
            for cat in t.categories.values()
            if cat["is_active"]
        },
    )
    match = re.search(r"(?:\b(?:question|mcq)\s*(?:id\s*)?#?|#)\s*(\d{1,18})\b", message, re.I)
    if match:
        row = (
            (
                await db.execute(
                    text("""
            SELECT q.id,q.subject_id,q.stem,q.option_a,q.option_b,q.option_c,q.option_d,
                   q.correct_option,q.marks,q.image_url,q.difficulty,s.slug,t.name topic,
                   t.subject_id topic_subject
            FROM questions q JOIN subjects s ON s.id=q.subject_id LEFT JOIN topics t ON t.id=q.topic_id
            WHERE q.id=:id AND q.status!='archived'
        """),
                    {"id": int(match[1])},
                )
            )
            .mappings()
            .first()
        )
        if not row:
            result["review"] = "Question unavailable"
        else:
            item, issue = inspect(row)
            result["review"] = dict(
                id=row["id"],
                stem=row["stem"][:3500],
                subject=row["slug"],
                topic=row["topic"],
                inferred_topic=item.topic if item else None,
                flag=issue,
                choices={k: row["option_" + k][:300] for k in "abcd"},
                key=row["correct_option"],
                image_attached=bool(row["image_url"]),
            )
    return result
