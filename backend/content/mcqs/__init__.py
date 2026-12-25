"""Question packs written for one USAT subject each (never shared with another subject).

Each subject folder holds text files of written questions; an optional calc_<subject>.py
adds calculation questions whose answers are worked out in code.

    # Topic name                (must be a topic of that subject)

    e|Question text             (e easy, m medium, h hard)
    =right|wrong|wrong|wrong
    explanation line            (3 to 7 lines)

*.pairs files hold facts that are asked from both sides; the wrong options come from the
other rows of the same block, so rows in a block must never fit each other's question:

    # Topic name
    @em|Question with {v}?|Question with {k}?     (a level for each, then the questions)
    key|value|line|line     ("Key: value." is added as the first line of the explanation)
"""

import hashlib
import importlib.util
import re
from dataclasses import dataclass
from pathlib import Path

HERE = Path(__file__).parent
LEVEL = {"e": "easy", "m": "medium", "h": "hard"}


@dataclass
class Mcq:
    topic: str
    difficulty: str
    stem: str
    right: str
    wrong: list[str]
    lines: list[str]


def norm(s: str) -> str:
    return re.sub(r"[^a-z0-9%]+", " ", s.lower()).strip()


def parse(path: Path) -> list[Mcq]:
    out: list[Mcq] = []
    topic = ""
    for block in re.split(r"\n\s*\n", path.read_text(encoding="utf-8")):
        rows = [r.rstrip() for r in block.strip().splitlines()]
        if not rows:
            continue
        if rows[0].startswith("# "):
            topic = rows[0][2:].strip()
            continue
        level, _, stem = rows[0].partition("|")
        if level not in LEVEL or len(rows) < 3 or not rows[1].startswith("="):
            raise ValueError(f"{path.name}: bad block: {rows[0][:80]}")
        right, *wrong = [o.strip() for o in rows[1][1:].split("|")]
        out.append(Mcq(topic, LEVEL[level], stem.strip(), right, wrong, rows[2:]))
    return out


def _others(pool: list[str], own: str, stem: str) -> list[str]:
    rest = [x for x in dict.fromkeys(pool) if x.lower() != own.lower()]
    return sorted(rest, key=lambda x: hashlib.md5((stem + x).encode()).hexdigest())[:3]


def parse_pairs(path: Path) -> list[Mcq]:
    out: list[Mcq] = []
    topic = ""
    for block in re.split(r"\n\s*\n", path.read_text(encoding="utf-8")):
        rows = [r.strip() for r in block.strip().splitlines() if r.strip()]
        if rows and rows[0].startswith("# "):
            topic = rows.pop(0)[2:].strip()
        if not rows:
            continue
        if not rows[0].startswith("@"):
            raise ValueError(f"{path.name}: block needs a @ line: {rows[0][:80]}")
        levels, *asks = rows[0][1:].split("|")
        facts = [r.split("|") for r in rows[1:]]
        for f in facts:
            if len(f) < 4:
                raise ValueError(f"{path.name}: short row: {f[0]}")
        for level, ask in zip(levels, asks, strict=True):
            if ("{k}" in ask) == ("{v}" in ask):
                raise ValueError(f"{path.name}: use {{k}} or {{v}}, not both: {ask}")
            answer = 1 if "{k}" in ask else 0  # asked with the key, answered with the value
            pool = [f[answer] for f in facts]
            if len({x.lower() for x in pool}) != len(pool):
                raise ValueError(f"{path.name}: two rows share an answer in: {ask}")
            for f in facts:
                stem = ask.replace("{k}", f[0]).replace("{v}", f[1])
                right = f[answer]
                if right.lower() in stem.lower():
                    raise ValueError(f"{path.name}: the question gives away its answer: {stem}")
                lead = f"{f[0][0].upper()}{f[0][1:]}: {f[1].rstrip('.')}."
                out.append(Mcq(topic, LEVEL[level], stem, right, _others(pool, right, stem), [lead, *f[2:]]))
    return out


def check(items: list[Mcq]) -> list[str]:
    bad, seen = [], set()
    for q in items:
        opts = [q.right, *q.wrong]
        if len(opts) != 4 or len({o.lower() for o in opts}) != 4 or not all(opts):
            bad.append(f"options: {q.stem[:70]}")
        if not 3 <= len(q.lines) <= 7:
            bad.append(f"{len(q.lines)} lines: {q.stem[:70]}")
        if sum(map(len, q.lines)) < 120:
            bad.append(f"thin explanation: {q.stem[:70]}")
        if not q.topic:
            bad.append(f"no topic: {q.stem[:70]}")
        key = norm(q.stem)
        if key in seen:
            bad.append(f"repeated: {q.stem[:70]}")
        seen.add(key)
    return bad


def load(subject: str) -> list[dict]:
    items = [q for p in sorted((HERE / subject).glob("*.txt")) for q in parse(p)]
    items += [q for p in sorted((HERE / subject).glob("*.pairs")) for q in parse_pairs(p)]
    calc = HERE / f"calc_{subject.replace('-', '_')}.py"
    if calc.exists():
        spec = importlib.util.spec_from_file_location(f"content.mcqs.{calc.stem}", calc)
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        items += mod.questions()
    if problems := check(items):
        raise ValueError(f"{subject}: {len(problems)} problems\n" + "\n".join(problems[:40]))
    # Right answers are spread evenly over A-D, in an order that never changes between runs.
    items.sort(key=lambda q: hashlib.md5(q.stem.encode()).hexdigest())
    out = []
    for i, q in enumerate(items):
        k = i % 4
        wrong = sorted(q.wrong, key=lambda o: hashlib.md5((q.stem + o).encode()).hexdigest())
        opts = [*wrong[:k], q.right, *wrong[k:]]
        out.append(
            {
                "topic": q.topic,
                "difficulty": LEVEL.get(q.difficulty, q.difficulty),
                "stem": q.stem,
                "a": opts[0], "b": opts[1], "c": opts[2], "d": opts[3],
                "correct": "ABCD"[k],
                "explanation": "\n".join(q.lines),
            }
        )
    return out
