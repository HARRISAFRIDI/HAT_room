"""USAT learning lessons written from the topics the USAT mock tests cover.

USAT only: lessons are saved with exam = USAT and no category, so every USAT category
that has the subject sees them and HAT students never do.
"""

from content.builder import build
from content.usat import (
    accounting,
    arts,
    biology,
    business,
    chemistry,
    english,
    from_text,
    maths,
    physics,
    quant,
    sciences_more,
)

EXAM = "USAT"
SOURCE = "HATroom USAT lessons"

_MODULES = (english, quant, maths, physics, chemistry, biology, sciences_more, business, arts, accounting, from_text)


def all_lessons() -> list[dict]:
    """Built lessons, in reading order, each with a sort_order that keeps subjects together."""
    out = []
    for i, lesson in enumerate((les for m in _MODULES for les in m.LESSONS), start=1):
        out.append({**build(lesson), "sort_order": 100 + i})
    return out
