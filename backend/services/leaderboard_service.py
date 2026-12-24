"""Top scorers for the public landing page: a short name, category and score, nothing else."""

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from core.config import get_settings

TOP = 3
MIN_QUESTIONS = 50  # full-length papers only: a short paper is too easy to top

# Each student's best full mock or past paper. A fixed paper counts on the first try only,
# because its answers are shown after submitting.
_TOP_SCORERS = text(
    """
    WITH best AS (
        SELECT DISTINCT ON (a.user_id) a.user_id, a.category_id, a.submitted_at,
               r.score * 100.0 / r.total_marks AS pct
        FROM attempts a
        JOIN results r ON r.attempt_id = a.id
        WHERE a.status = 'submitted' AND a.mode IN ('full_mock', 'past_paper')
          AND r.total_marks > 0 AND r.score > 0 AND a.question_count >= :min_questions
          AND NOT EXISTS (
              SELECT 1 FROM attempts p
              WHERE p.user_id = a.user_id AND p.mock_test_id = a.mock_test_id
                AND p.status = 'submitted' AND p.submitted_at < a.submitted_at)
        ORDER BY a.user_id, pct DESC, a.submitted_at
    )
    SELECT u.full_name, c.code AS category, b.pct
    FROM best b
    JOIN users u ON u.id = b.user_id
    JOIN categories c ON c.id = b.category_id
    WHERE u.is_active AND u.role = 'student' AND lower(u.email) <> ALL(:hidden)
    ORDER BY b.pct DESC, b.submitted_at
    LIMIT :top
    """
)


def public_name(full_name: str) -> str:
    """ "Ayesha Noor Khan" -> "Ayesha K.": enough for the student, not a full identity."""
    parts = full_name.split()
    if not parts or "@" in full_name:
        return "Student"
    first = parts[0][:20]
    return f"{first} {parts[-1][0].upper()}." if len(parts) > 1 else first


async def top_scorers(db: AsyncSession) -> list[dict]:
    rows = await db.execute(
        _TOP_SCORERS,
        {
            "top": TOP,
            "min_questions": MIN_QUESTIONS,
            "hidden": sorted(get_settings().hidden_scorers),
        },
    )
    return [
        {"name": public_name(r.full_name), "category": r.category, "percent": round(r.pct)}
        for r in rows
    ]
