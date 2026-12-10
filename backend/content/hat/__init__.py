"""HAT learning lessons written from the topics the HAT mock tests cover.

HAT only: lessons are saved with exam = HAT and no category. Every HAT category has the
same three subjects (Analytical, English Verbal, Quantitative), so each sees all of them
and USAT students never do.
"""

from content.builder import build
from content.hat import analytical, english, quant

EXAM = "HAT"
SOURCE = "HATroom HAT lessons"

_MODULES = (english, analytical, quant)


def all_lessons() -> list[dict]:
    """Built lessons, in reading order, each with a sort_order that keeps subjects together."""
    out = []
    for i, lesson in enumerate((les for m in _MODULES for les in m.LESSONS), start=1):
        out.append({**build(lesson), "sort_order": 200 + i})
    return out
