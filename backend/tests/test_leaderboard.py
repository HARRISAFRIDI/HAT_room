"""Top scorers on the public landing page."""

import uuid
from datetime import UTC, datetime, timedelta

import pytest
from sqlalchemy import text

from core.config import get_settings
from db.session import build_engine
from services.leaderboard_service import single_names
from tests.conftest import TEST_DB


@pytest.mark.parametrize(
    ("full", "names"),
    [
        ("Ayesha Noor Khan", ["Ayesha", "Khan"]),
        ("  Bilal  Ahmed ", ["Bilal", "Ahmed"]),
        ("M. Irshad A.", ["Irshad", "Irshad"]),
        ("a@b.pk", []),
        ("", []),
    ],
)
def test_single_names(full, names):
    assert single_names(full) == names


async def test_top_scorers(app, student, monkeypatch):
    engine = build_engine(TEST_DB, pool_size=0)
    tag = uuid.uuid4().hex[:6]
    now = datetime.now(UTC)

    async with engine.begin() as conn:
        # Leave out students from other tests, whatever they scored.
        others = ",".join(await conn.scalars(text("SELECT email FROM users")))
        monkeypatch.setattr(get_settings(), "hidden_scorer_emails", others)
        category = await conn.scalar(text("SELECT id FROM categories WHERE code = 'HAT-I'"))
        paper = await conn.scalar(
            text(
                "INSERT INTO mock_tests (category_id, title, kind, duration_min, question_count)"
                " VALUES (:c, 'Board paper', 'past_paper', 120, 100) RETURNING id"
            ),
            {"c": category},
        )

        async def person(name: str, role="student", active=True, email: str | None = None):
            uid = uuid.uuid4()
            await conn.execute(
                text(
                    "INSERT INTO users (id, email, full_name, role, is_active)"
                    " VALUES (:i, :e, :n, :r, :a)"
                ),
                {"i": uid, "e": f"{email or name.split()[0].lower()}-{tag}@test.pk", "n": name, "r": role, "a": active},
            )
            return uid

        async def sat(uid, score, mode="full_mock", count=100, mock=None, day=0):
            aid = uuid.uuid4()
            await conn.execute(
                text(
                    "INSERT INTO attempts (id, user_id, category_id, mock_test_id, mode, title,"
                    " status, question_count, submitted_at)"
                    " VALUES (:i, :u, :c, :m, :mode, 'T', 'submitted', :n, :at)"
                ),
                {"i": aid, "u": uid, "c": category, "m": mock, "mode": mode, "n": count,
                 "at": now + timedelta(days=day)},
            )
            await conn.execute(
                text(
                    "INSERT INTO results (attempt_id, score, total_marks, correct, incorrect,"
                    " unanswered, accuracy, time_used_sec, section_breakdown, subject_breakdown)"
                    " VALUES (:i, :s, :n, 0, 0, 0, 0, 60, '[]', '[]')"
                ),
                {"i": aid, "s": score, "n": count},
            )

        ayesha = await person("Ayesha Noor Khan")
        await sat(ayesha, 97)
        await sat(ayesha, 95, day=1)  # listed once, with the best score
        bilal = await person("Bilal Ahmed")
        await sat(bilal, 94, mode="past_paper", mock=paper)
        await sat(bilal, 100, mode="past_paper", mock=paper, day=1)  # retake: ignored
        # Same name on another account (emails differ): only the better score is listed.
        await sat(await person("bilal  AHMED", email="other-bilal"), 93)
        await sat(await person("Ayesha Siddiqui", email="sana"), 93)
        await sat(await person("Fourth Place"), 92)
        await sat(await person("Quiz Only"), 20, mode="quiz", count=20)
        await sat(await person("Short Paper"), 10, count=10)
        await sat(await person("Admin User", role="admin"), 99)
        await sat(await person("Blocked User", active=False), 99)
    await engine.dispose()

    r = await student.get("/top-scorers")
    assert r.status_code == 200
    assert r.json() == [
        {"name": "Ayesha", "category": "HAT-I", "percent": 97},
        {"name": "Bilal", "category": "HAT-I", "percent": 94},
        {"name": "Siddiqui", "category": "HAT-I", "percent": 93},
    ]
    assert "public" in r.headers["cache-control"]

    # A student who asks to be left out is skipped.
    monkeypatch.setattr(get_settings(), "hidden_scorer_emails", f"{others}, Sana-{tag}@test.pk ")
    assert [p["name"] for p in (await student.get("/top-scorers")).json()] == [
        "Ayesha", "Bilal", "Fourth",
    ]

    # A display name replaces the account name.
    monkeypatch.setattr(
        get_settings(), "scorer_display_names", f"bilal-{tag}@test.pk = Irshad, bad"
    )
    assert (await student.get("/top-scorers")).json()[1]["name"] == "Irshad"
