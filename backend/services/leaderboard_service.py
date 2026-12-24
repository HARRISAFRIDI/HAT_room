"""Top scorers for the public landing page: a single name, category and score, nothing else."""

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from core.config import get_settings

TOP = 3
CANDIDATES = 50  # read a few more than needed: repeated names are skipped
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
    SELECT lower(u.email) AS email, u.full_name, c.code AS category, b.pct
    FROM best b
    JOIN users u ON u.id = b.user_id
    JOIN categories c ON c.id = b.category_id
    WHERE u.is_active AND u.role = 'student' AND lower(u.email) <> ALL(:hidden)
    ORDER BY b.pct DESC, b.submitted_at
    LIMIT :candidates
    """
)


def single_names(full_name: str) -> list[str]:
    """Names to try, in order: first name, then last name. Skips initials and emails."""
    if "@" in full_name:
        return []
    parts = [p for p in full_name.split() if len(p.strip(".")) > 1]
    return [parts[0], parts[-1]] if parts else []


async def top_scorers(db: AsyncSession) -> list[dict]:
    """Best first, one single name each and never the same name twice.

    A second Muhammad is listed by last name; an account with the same full name as one
    already listed is skipped, and the next student moves up.
    """
    settings = get_settings()
    rows = await db.execute(
        _TOP_SCORERS,
        {
            "candidates": CANDIDATES,
            "min_questions": MIN_QUESTIONS,
            "hidden": sorted(settings.hidden_scorers),
        },
    )
    top: list[dict] = []
    people: set[str] = set()
    shown: set[str] = set()
    for r in rows:
        person = " ".join(r.full_name.split()).casefold()
        custom = settings.scorer_names.get(r.email)
        options = [custom] if custom else single_names(r.full_name)
        name = next((n for n in options if n.casefold() not in shown), None)
        if name is None or person in people:
            continue
        people.add(person)
        shown.add(name.casefold())
        top.append({"name": name, "category": r.category, "percent": round(r.pct)})
        if len(top) == TOP:
            break
    return top
