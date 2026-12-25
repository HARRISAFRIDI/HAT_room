"""Reads the lessons in content/usat/text/<subject-slug>.txt.

    = Lesson title | summary
    + Topic title
    c concept      d definition    p paragraph     - bullet
    f formula      q question => solution          t tip || Urdu line
    r remember     a analogy       x common mistake   n note
"""

from pathlib import Path

from content.builder import Lesson, Topic

HERE = Path(__file__).parent / "text"
FIELDS = {"d": "definition", "f": "formula", "a": "analogy", "x": "mistake"}
BILINGUAL = {"t": "tip", "r": "remember", "n": "note"}


def _both(s: str):
    en, sep, ur = s.partition(" || ")
    return (en.strip(), ur.strip()) if sep else en.strip()


def parse(path: Path) -> list[Lesson]:
    lessons: list[Lesson] = []
    for no, raw in enumerate(path.read_text(encoding="utf-8").splitlines(), start=1):
        if not raw.strip():
            continue
        mark, _, rest = raw.partition(" ")
        rest = rest.strip()
        if mark == "=":
            title, _, summary = rest.partition(" | ")
            lessons.append(Lesson(path.stem, title, summary, []))
            continue
        if mark == "+":
            lessons[-1].topics.append(Topic(rest, concept=""))
            continue
        tp = lessons[-1].topics[-1]
        if mark == "c":
            tp.concept = rest
        elif mark == "p":
            tp.explain.append(rest)
        elif mark == "-":
            if tp.explain and isinstance(tp.explain[-1], list):
                tp.explain[-1].append(rest)
            else:
                tp.explain.append([rest])
        elif mark == "q":
            ask, sep, sol = rest.partition(" => ")
            if not sep:
                raise ValueError(f"{path.name}:{no}: an example needs ' => ' before its solution")
            tp.example = (ask, sol)
        elif mark in FIELDS:
            setattr(tp, FIELDS[mark], rest)
        elif mark in BILINGUAL:
            setattr(tp, BILINGUAL[mark], _both(rest))
        else:
            raise ValueError(f"{path.name}:{no}: unknown mark {mark!r}")
    for les in lessons:
        for tp in les.topics:
            if not tp.concept or not (tp.explain or tp.example):
                raise ValueError(f"{path.name}: '{tp.title}' needs a concept and an explanation or example")
    return lessons


LESSONS = [les for p in sorted(HERE.glob("*.txt")) for les in parse(p)]
