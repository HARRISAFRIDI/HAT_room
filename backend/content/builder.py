"""Builds USAT and HAT learning lessons in the Learn block format.

Every lesson opens with what it covers (the student page lists the topics from the
headings), then each topic walks the same path so students always know what comes next:

    concept -> definition -> explanation -> formula -> example (+ solution)
    -> tip -> remember -> analogy -> common mistake

Tips, notes and memory lines may carry one short Urdu sentence (`ur`), shown under the
English in Nastaliq. Keep Urdu to a line or two per topic: the lesson is in English.
"""

from dataclasses import dataclass, field

Bilingual = str | tuple[str, str]  # "English" or ("English", "اردو")


@dataclass
class Topic:
    title: str
    concept: str
    definition: str | None = None
    explain: list[str | list[str]] = field(default_factory=list)
    formula: str | None = None
    example: tuple[str, str] | None = None  # (question, worked solution)
    tip: Bilingual | None = None
    remember: Bilingual | None = None
    analogy: str | None = None
    mistake: str | None = None
    note: Bilingual | None = None


@dataclass
class Lesson:
    subject: str  # subject slug
    title: str
    summary: str
    topics: list[Topic]


def _callout(kind: str, value: Bilingual, **extra) -> dict:
    if isinstance(value, tuple):
        text, ur = value
        return {"t": "callout", "kind": kind, "text": text, "ur": ur, **extra}
    return {"t": "callout", "kind": kind, "text": value, **extra}


def topic_blocks(tp: Topic) -> list[dict]:
    out: list[dict] = [{"t": "h", "text": tp.title}, _callout("concept", tp.concept)]
    if tp.definition:
        out.append(_callout("definition", tp.definition))
    for part in tp.explain:
        if isinstance(part, list):
            out.append({"t": "ul", "items": part})
        else:
            out.append({"t": "p", "text": part})
    if tp.formula:
        out.append(_callout("formula", tp.formula))
    if tp.example:
        q, sol = tp.example
        out.append({"t": "callout", "kind": "example", "text": q, "solution": sol})
    for kind in ("tip", "remember", "analogy", "mistake", "note"):
        value = getattr(tp, kind)
        if value:
            out.append(_callout(kind, value))
    return out


def _words(blocks: list[dict]) -> int:
    n = 0
    for b in blocks:
        for key in ("text", "solution"):
            n += len(str(b.get(key, "")).split())
        n += sum(len(i.split()) for i in b.get("items", []))
    return n


def build(lesson: Lesson) -> dict:
    body = [b for tp in lesson.topics for b in topic_blocks(tp)]
    return {
        "subject": lesson.subject,
        "title": lesson.title,
        "summary": lesson.summary,
        "body": body,
        "minutes": max(3, min(30, round(_words(body) / 160))),
    }
