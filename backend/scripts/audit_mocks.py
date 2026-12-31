"""Read-only audit of all published MCQs and past papers.

Run python -m scripts.audit_mocks --output mock-audit.json from backend.
The output contains IDs and counts only, never raw questions or answer keys.
"""

import argparse
import asyncio
import json
from collections import defaultdict
from pathlib import Path

from sqlalchemy import text

from core.errors import AppError
from db.session import get_sessionmaker
from services.mock_engine import PATTERNS, select_items
from services.mock_quality import audit, profile


def report(rows, papers):
    bank = defaultdict(list)
    for q in rows:
        bank[q["exam_id"]].append(q)
    items = {}
    flags = {}
    duplicates = defaultdict(list)
    for exam, questions in bank.items():
        valid, issues = audit(questions)
        flags.update(issues)
        items.update(valid)
        for i in valid.values():
            duplicates[exam, i.key].append(i.id)
    categories = {}
    for code, fields in PATTERNS.items():
        plan = {s: dict(mcq_count=n) for s, n in fields}
        refs = [p for p in papers if p["code"] == code]
        reference = [items[p["question_id"]] for p in refs if p["question_id"] in items]
        result = dict(
            papers=len({p["id"] for p in refs}),
            subjects={s: profile(i for i in reference if i.slug == s) for s in plan},
        )
        pool = {
            q["id"]: items[q["id"]]
            for q in rows
            if q["exam"] == code.split("-")[0] and q["slug"] in plan and q["id"] in items
        }
        try:
            mock = select_items(pool, plan, code.startswith("USAT-"), reference, {})
            result["trial"] = profile(mock)
        except AppError as error:
            result["error"] = error.message
        categories[code] = result
    return dict(
        scanned=len(rows),
        excluded=flags,
        duplicate_stems=[ids for ids in duplicates.values() if len(ids) > 1],
        missing_topics=sum(not q["topic"] for q in rows),
        categories=categories,
    )


async def main(output):
    async with get_sessionmaker()() as db:
        await db.execute(text("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY"))
        rows = (
            (
                await db.execute(
                    text("""
          SELECT q.id,q.exam_id,e.code exam,s.slug,q.subject_id,t.name topic,q.stem,
                 q.option_a,q.option_b,q.option_c,q.option_d,q.correct_option,q.difficulty,
                 q.image_url,q.marks,t.subject_id topic_subject
          FROM questions q JOIN subjects s ON q.subject_id=s.id JOIN exams e ON q.exam_id=e.id
          LEFT JOIN topics t ON t.id=q.topic_id WHERE q.status='published' ORDER BY q.id
        """)
                )
            )
            .mappings()
            .all()
        )
        papers = (
            (
                await db.execute(
                    text("""
          SELECT m.id,c.code,p.question_id FROM mock_test_questions p
          JOIN mock_tests m ON m.id=p.mock_test_id JOIN categories c ON c.id=m.category_id
          WHERE m.kind='past_paper' AND m.status='published'
        """)
                )
            )
            .mappings()
            .all()
        )
    result = report(rows, papers)
    output.write_text(json.dumps(result, indent=2), encoding="utf8")
    print(
        f"Scanned {len(rows)} published questions. Review {len(result['excluded'])} flagged records."
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, required=True)
    asyncio.run(main(parser.parse_args().output))
