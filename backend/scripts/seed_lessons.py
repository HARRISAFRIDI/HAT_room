"""Publish the built-in learning lessons (content/usat, content/hat).

    python -m scripts.seed_lessons usat             # upsert the USAT lessons into DATABASE_URL
    python -m scripts.seed_lessons hat --sql FILE   # write the HAT upsert as SQL, touch no DB

Each pack's lessons are saved with that exam and no category, so every category of the exam
that has the subject sees them and the other exam never does. Lessons are matched by
(source_name, title): running it again updates their text and keeps students' progress.
"""

import argparse
import asyncio
import json
import re

from sqlalchemy import text

from content import PACKS

UPSERT = """
WITH ex AS (SELECT id FROM exams WHERE code = :exam),
     sub AS (SELECT id FROM subjects WHERE slug = :subject),
     upd AS (
       UPDATE lessons SET summary = :summary, body = CAST(:body AS jsonb), minutes = :minutes,
              subject_id = (SELECT id FROM sub), exam_id = (SELECT id FROM ex), category_id = NULL,
              sort_order = :sort_order, status = 'published',
              published_at = coalesce(published_at, now()), updated_at = now()
       WHERE source_name = :source AND title = :title
       RETURNING id)
INSERT INTO lessons (exam_id, category_id, subject_id, title, summary, body, minutes, status,
                     sort_order, source_name, published_at)
SELECT (SELECT id FROM ex), NULL, (SELECT id FROM sub), :title, :summary, CAST(:body AS jsonb),
       :minutes, 'published', :sort_order, :source, now()
WHERE NOT EXISTS (SELECT 1 FROM upd) AND EXISTS (SELECT 1 FROM sub) AND EXISTS (SELECT 1 FROM ex)
"""


def _params(pack, les: dict) -> dict:
    return {
        "exam": pack.EXAM,
        "subject": les["subject"],
        "title": les["title"],
        "summary": les["summary"],
        "body": json.dumps(les["body"], ensure_ascii=False),
        "minutes": les["minutes"],
        "sort_order": les["sort_order"],
        "source": pack.SOURCE,
    }


def _lit(v) -> str:
    if isinstance(v, int):
        return str(v)
    return "'" + str(v).replace("'", "''") + "'"


def to_sql(pack) -> str:
    parts = ["BEGIN;"]
    for les in pack.all_lessons():
        p = _params(pack, les)
        # One pass, so text inside a value is never substituted again.
        sql = re.sub(
            r":(\w+)", lambda m, p=p: _lit(p[m.group(1)]) if m.group(1) in p else m.group(0), UPSERT
        )
        parts.append(sql.strip() + ";")
    parts.append("COMMIT;")
    return "\n".join(parts)


async def upsert(conn, pack) -> int:
    lessons = pack.all_lessons()
    for les in lessons:
        await conn.execute(text(UPSERT), _params(pack, les))
    return len(lessons)


async def _main(name: str, sql_path: str | None) -> None:
    pack = PACKS[name]
    if sql_path:
        with open(sql_path, "w", encoding="utf-8") as f:
            f.write(to_sql(pack))
        print(f"Wrote {len(pack.all_lessons())} {pack.EXAM} lessons to {sql_path}")
        return
    from core.config import get_settings
    from db.session import build_engine

    s = get_settings()
    engine = build_engine(s.database_url_migrations or s.database_url, pool_size=0)
    async with engine.begin() as conn:
        n = await upsert(conn, pack)
    await engine.dispose()
    print(f"Published {n} {pack.EXAM} lessons.")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("pack", choices=sorted(PACKS), help="which exam's lessons to publish")
    ap.add_argument("--sql", help="write SQL to this file instead of touching a database")
    args = ap.parse_args()
    asyncio.run(_main(args.pack, args.sql))
