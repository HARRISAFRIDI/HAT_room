from collections import Counter

import pytest

from core.errors import AppError
from db.session import get_sessionmaker
from services.mock_engine import PATTERNS, generate, select_items
from services.mock_quality import QUANT, USAT_TOPICS, VERBAL, audit, inspect
from services.taxonomy import get_taxonomy


def question(i, stem, slug=VERBAL, **extra):
    base = dict(
        id=i,
        stem=stem,
        option_a="red",
        option_b="blue",
        option_c="green",
        option_d="pink",
        correct_option="B",
        marks=1,
        topic=None,
        subject_id=1,
        topic_subject=None,
        slug=slug,
        difficulty="medium",
        image_url=None,
    )
    return base | extra


@pytest.mark.parametrize(
    "row",
    [
        question(1, "Solve for x if x + 2 = 5"),
        question(2, "KEYBOARD : INPUT ::", QUANT),
        question(3, "According to the passage, who won?"),
        question(4, "Use the following diagram to select the missing angle.", QUANT),
        question(5, "Select a word", option_a=" blue "),
        question(6, "Select a word", correct_option="E"),
        question(7, "Select a word", topic_subject=2),
        question(8, "Find the derivative of x squared", QUANT),
    ],
)
def test_flag(row):
    assert inspect(row)[1]


@pytest.mark.parametrize(
    ("stem", "topic"),
    [
        ("35% of 200 = ______.", "arithmetic"),
        ("If f(x) = x + 2, find f(3)", "algebra"),
        ("If 2x + 5 = 9, find x", "equations"),
        ("Find the area of a triangle", "geometry"),
        ("What is the median of 2, 4 and 8?", "statistics"),
        ("How many workers finish in five days?", "scenario"),
    ],
)
def test_inferred_topic(stem, topic):
    assert inspect(question(1, stem, QUANT))[0].topic == topic


def test_group_and_duplicate_safety():
    stem = (
        "Passage: A farmer used solar energy to pump water for his crops every summer. Question: "
    )
    rows = [question(1, stem + "Who?"), question(2, stem + "When?"), question(3, "She ____ here.")]
    items, issues = audit(rows)
    assert not issues
    plan = {VERBAL: dict(mcq_count=3, section_id=1)}
    out = select_items(items, plan, False, [], {})
    assert abs(out.index(items[1]) - out.index(items[2])) == 1
    rows[1]["option_a"] = ""
    assert set(audit(rows)[1]) == {1, 2}
    with pytest.raises(AppError, match="incomplete"):
        select_items(
            items,
            {VERBAL: dict(mcq_count=1, section_id=1)},
            False,
            [],
            {},
            [dict(question_id=1, section_id=1)],
        )
    duplicates, _ = audit([question(1, "He ___ there."), question(2, "HE   ___ there.")])
    with pytest.raises(AppError, match="Insufficient"):
        select_items(duplicates, {VERBAL: dict(mcq_count=2)}, False, [], {})


def test_difficulty_and_freshness():
    items, _ = audit(
        [
            question(idx, "She ___ here " + chr(idx + 65), difficulty=level)
            for idx, level in enumerate(["easy", "medium", "medium", "hard"] * 4)
        ]
    )
    plan = {VERBAL: dict(mcq_count=8)}
    first = select_items(items, plan, False, [], {})
    second = select_items(items, plan, False, [], {i.id: 1 for i in first})
    assert not set(first).intersection(second)
    for mock in (first, second):
        assert Counter(i.difficulty for i in mock) == dict(easy=2, medium=4, hard=2)


async def test_all_blueprints_and_shortages(question_bank):
    from services.mock_engine import blueprint

    async with get_sessionmaker()() as db:
        taxonomy = await get_taxonomy(db)
        assert len(PATTERNS) == 11
        for code in PATTERNS:
            assert blueprint(taxonomy, taxonomy.category(code))
        with pytest.raises(AppError, match="Insufficient"):
            await generate(db, taxonomy, taxonomy.category("USAT-GS"))
        assert sum(USAT_TOPICS[VERBAL].values()) == 20
        assert sum(USAT_TOPICS[QUANT].values()) == 25
