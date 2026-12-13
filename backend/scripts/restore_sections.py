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
    async with engine.begin() as conn:
        await conn.execute(text(
            "CREATE TEMP TABLE _restore (stem text, option_a text, option_b text, option_c text, "
            "option_d text, correct text, explanation text, difficulty text, section text) ON COMMIT DROP"
        ))
        for i in range(0, len(rows), 1000):
            await conn.execute(text(
                "INSERT INTO _restore VALUES (:stem, :option_a, :option_b, :option_c, :option_d, "
                ":correct, :explanation, :difficulty, :section)"
            ), rows[i:i + 1000])
        missing = (await conn.execute(text(
            "SELECT r.section, count(*) FROM _restore r WHERE NOT EXISTS (SELECT 1 FROM questions q "
            "JOIN exams e ON e.id = q.exam_id WHERE e.code = :exam AND q.stem = r.stem) GROUP BY 1"
        ), {"exam": exam})).all()
        print("Missing from the bank:", dict(missing) or "none")
        if not apply:
            print("Dry run: nothing written. Add --apply to add them.")
            await conn.rollback()
        else:
            added = (await conn.execute(text(
                "INSERT INTO questions (exam_id, subject_id, stem, option_a, option_b, option_c, option_d, "
                "correct_option, explanation, difficulty, status, import_batch, published_at) "
                "SELECT e.id, sub.id, r.stem, r.option_a, r.option_b, r.option_c, r.option_d, r.correct, "
                "r.explanation, r.difficulty, 'published', :batch, now() "
                "FROM _restore r JOIN subjects sub ON sub.slug = r.section JOIN exams e ON e.code = :exam "
                "WHERE NOT EXISTS (SELECT 1 FROM questions q WHERE q.exam_id = e.id AND q.stem = r.stem)"
            ), {"exam": exam, "batch": batch})).rowcount
            print(f"Added {added} questions (batch {batch}).")
    await engine.dispose()


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("exam", choices=["HAT", "USAT"])
    ap.add_argument("files", nargs="+", help="the CSV files the questions came from")
    ap.add_argument("--apply", action="store_true", help="write to the database (default: dry run)")
    args = ap.parse_args()
    asyncio.run(_main(args.exam, args.files, args.apply))
