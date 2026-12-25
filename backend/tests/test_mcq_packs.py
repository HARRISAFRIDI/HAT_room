"""Every written question pack must be complete, unique and explained."""

from pathlib import Path

import pytest

import content.mcqs as packs
from content.usat import all_lessons

SUBJECTS = sorted(p.name for p in Path(packs.HERE).iterdir() if p.is_dir() and any(p.glob("*.txt")))


@pytest.mark.parametrize("subject", SUBJECTS)
def test_pack(subject):
    items = packs.load(subject)  # raises on repeats, bad options or explanations outside 3-7 lines
    assert len(items) >= 500
    counts = [sum(q["correct"] == k for q in items) for k in "ABCD"]
    assert max(counts) - min(counts) <= 1
    assert {q["difficulty"] for q in items} == {"easy", "medium", "hard"}
    assert any(les["subject"] == subject for les in all_lessons())


def test_no_question_is_in_two_subjects():
    seen: dict[str, str] = {}
    for subject in SUBJECTS:
        for q in packs.load(subject):
            assert seen.setdefault(packs.norm(q["stem"]), subject) == subject, q["stem"]
