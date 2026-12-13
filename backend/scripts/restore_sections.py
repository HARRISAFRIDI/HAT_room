"""Put aptitude questions back from their source CSVs, each in its right section.

    python -m scripts.restore_sections HAT file1.csv file2.csv ...            # dry run
    python -m scripts.restore_sections HAT file1.csv file2.csv ... --apply    # write to DATABASE_URL

Every row is sorted into English (Verbal), Analytical or Quantitative by
`subject_detect.aptitude_section`. A row is added, published, only when no question of that
exam already has the same text, so running it again adds nothing twice. Rows the rules
cannot place are skipped.
"""

import argparse
import asyncio
import csv
import hashlib
import json
import time

from sqlalchemy import text

from services.subject_detect import aptitude_section

COLUMNS = ("stem", "option_a", "option_b", "option_c", "option_d", "correct", "explanation", "difficulty")


def load(paths: list[str]) -> tuple[list[dict], int, int]:
    rows: dict[str, dict] = {}
    unplaced = invalid = 0
    for path in paths:
        with open(path, encoding="utf-8-sig", newline="") as fh:
            for raw in csv.DictReader(fh):
                r = {(k or "").strip().lower(): (v or "").strip() for k, v in raw.items()}
                stem = r.get("question") or r.get("stem") or ""
                opts = [r.get(f"option_{x}", "") for x in "abcd"]
                correct = r.get("correct", "").upper().strip(" .)(")
                if not stem or not all(opts) or correct not in ("A", "B", "C", "D"):
                    invalid += 1
                    continue
                section = aptitude_section(stem, opts)
                if section is None:
                    unplaced += 1
                    continue
                difficulty = r.get("difficulty", "").lower()
                rows.setdefault(stem, {
                    "stem": stem, "option_a": opts[0], "option_b": opts[1], "option_c": opts[2],
                    "option_d": opts[3], "correct": correct, "explanation": r.get("explanation") or None,
                    "difficulty": difficulty if difficulty in ("easy", "medium", "hard") else "medium",
                    "section": section,
                })
    return list(rows.values()), unplaced, invalid


async def _main(exam: str, paths: list[str], apply: bool) -> None:
    rows, unplaced, invalid = load(paths)
    print(f"{len(rows)} distinct questions placed; {unplaced} unclear and {invalid} invalid rows skipped.")
    from core.config import get_settings
    from db.session import build_engine

    s = get_settings()
    engine = build_engine(s.database_url_migrations or s.database_url, pool_size=0)
    batch = time.strftime("restore-%Y%m%d%H%M%S")
    src = (
        "WITH r AS (SELECT * FROM json_to_recordset(CAST(:rows AS json)) AS x(stem text, option_a text, "
        "option_b text, option_c text, option_d text, correct text, explanation text, difficulty text, "
        "section text)), e AS (SELECT id FROM exams WHERE code = :exam), "
        "m AS (SELECT * FROM r) "
    )
    insert_sql = text(
        src + "INSERT INTO questions (exam_id, subject_id, stem, option_a, option_b, option_c, option_d, "
        "correct_option, explanation, difficulty, status, import_batch, published_at) "
        "SELECT e.id, sub.id, m.stem, m.option_a, m.option_b, m.option_c, m.option_d, m.correct, "
        "m.explanation, m.difficulty, 'published', :batch, now() "
        "FROM m JOIN subjects sub ON sub.slug = m.section CROSS JOIN e"
    )
    async with engine.begin() as conn:
        await conn.execute(text("SET LOCAL statement_timeout = '300s'"))
        have = {
            h for (h,) in await conn.execute(text(
                "SELECT md5(q.stem) FROM questions q JOIN exams e ON e.id = q.exam_id WHERE e.code = :exam"
            ), {"exam": exam})
        }
        missing = [r for r in rows if hashlib.md5(r["stem"].encode()).hexdigest() not in have]
        by_section: dict[str, int] = {}
        for r in missing:
            by_section[r["section"]] = by_section.get(r["section"], 0) + 1
        print(f"{len(have)} questions already in the bank; missing: {by_section or 'none'}")
    if not apply:
        print("Dry run: nothing written. Add --apply to add them.")
    else:
        # One transaction per batch: on a slow link, finished batches stay saved and a
        # rerun skips them (they are then already in the bank).
        added = 0
        for i in range(0, len(missing), 500):
            async with engine.begin() as conn:
                await conn.execute(text("SET LOCAL statement_timeout = '300s'"))
                added += (await conn.execute(insert_sql, {
                    "rows": json.dumps(missing[i:i + 500]), "exam": exam, "batch": batch,
                })).rowcount
            print(f"  {min(i + 500, len(missing))}/{len(missing)}", flush=True)
        print(f"Added {added} questions (batch {batch}).")
    await engine.dispose()


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("exam", choices=["HAT", "USAT"])
    ap.add_argument("files", nargs="+", help="the CSV files the questions came from")
    ap.add_argument("--apply", action="store_true", help="write to the database (default: dry run)")
    args = ap.parse_args()
    asyncio.run(_main(args.exam, args.files, args.apply))
