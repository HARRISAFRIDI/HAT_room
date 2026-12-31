"""Conservative, read-only checks shared by mock selection and the admin audit."""

import re
from collections import Counter, defaultdict
from dataclasses import dataclass

from services.subject_detect import aptitude_section

VERBAL = "english-verbal"
QUANT = "quantitative"
ANALYTICAL = "analytical"
USAT_TOPICS = {
    VERBAL: {"analogy": 5, "vocabulary": 4, "completion": 6, "comprehension": 5},
    QUANT: {
        "arithmetic": 6,
        "algebra": 4,
        "geometry": 3,
        "equations": 3,
        "statistics": 3,
        "scenario": 6,
    },
}
CONTEXT = re.compile(
    r"^(?:read (?:the |this )?)?(passage|scenario|puzzle|data|table|chart|stimulus|rules)\s*:\s*(.+?)\s+(?:question|q)\s*\d*\s*[:.)]\s*(.+)$",
    re.I | re.S,
)
MISSING = re.compile(
    r"\b(?:above|below|following|given|preceding) (?:passage|scenario|diagram|figure|chart|graph|table|puzzle)|\b(?:passage|diagram|figure|chart|graph|table|scenario) (?:given |shown )?(?:above|below)|according to the passage|refer to (?:the )?(?:figure|diagram|table|passage)|^(?:read (?:the )?)?(?:passage|scenario|puzzle|table|chart)\s*:",
    re.I,
)
MATH = re.compile(
    r"[=√%]|\d\s*[+*/×÷−-]\s*\d|\b(?:calculate|simplify|solve for|square root|perimeter|equation|profit|probability|ratio of|average of|value of x|variance)\b",
    re.I,
)


def norm(s):
    return " ".join(s.casefold().split())


def infer(slug, stem, topic, group):
    s = norm(stem)
    tag = norm(topic or "")
    if slug == VERBAL:
        if group and group.startswith("passage:"):
            return "comprehension"
        if "::" in s or "analogy" in s or "analog" in tag:
            return "analogy"
        if re.search(
            r"synonym|antonym|opposite|similar in meaning|nearly means|closest in meaning|meaning of|vocabulary",
            s + " " + tag,
        ) or re.search(r"\b[A-Z]{4,}\b", stem):
            return "vocabulary"
        if "__" in s or "completion" in tag:
            return "completion"
        return tag or "language"
    if slug == QUANT:
        if re.search(
            r"angle|triangle|circle|radius|area of|volume|perimeter|polygon|rectangle|diameter|geometry|diagonal|parallel|circumference|cube of side|cylinder|hexagon",
            s + " " + tag,
        ):
            return "geometry"
        if re.search(
            r"\b(mean|median|mode|statistics|variance|standard deviation|probability|average|frequency)\b",
            s + " " + tag,
        ):
            return "statistics"
        if (
            "equation" in tag
            or re.search(r"equation|roots? of|solve for", s)
            or (
                re.search(r"=\s*(?!\s|_)\S", s)
                and re.search(r"(?<![a-z])[xyz](?![a-z])", s)
                and not re.search(r"\b[fg]\(", s)
            )
        ):
            return "equations"
        if re.search(
            r"algebra|function|\b[fg]\(|\b[xyz]\b|[a-z][²³]|polynomial|logarithm|factoriz|simplify|sets?:",
            s + " " + tag,
        ):
            return "algebra"
        if re.search(
            r"\b(hours?|minutes?|workers?|days?|years?|speed|distance|profit|cost|price|money|sold|bought|rs|rupees|students?|persons?|ages?|km|litres?|train|bus|salary|scenario|mental|word problems)\b",
            s + " " + tag,
        ):
            return "scenario"
        return "arithmetic"
    if slug == ANALYTICAL:
        if re.search(r"premises|conclusion|syllogism|deduc", s):
            return "deductions"
        if re.search(r"argument|assumption|strengthen|weaken", s):
            return "arguments"
        if re.search(r"order|slots?|position|seated|sitting|row|before|after", s):
            return "arrangements"
        return tag or "logic"
    return tag or "general"


@dataclass(frozen=True)
class Item:
    id: int
    slug: str
    topic: str
    difficulty: str
    key: str
    group: str
    words: int
    operations: int
    style: str


def inspect(q):
    stem = q["stem"].strip()
    slug = q["slug"]
    opts = [norm(q["option_" + k]) for k in "abcd"]
    if q["marks"] != 1:
        return None, "full mocks require one mark per MCQ"
    if not stem or not all(opts) or len(set(opts)) < 4 or q["correct_option"] not in list("ABCD"):
        return None, "invalid stem, choices or key"
    if q["topic_subject"] is not None and q["topic_subject"] != q["subject_id"]:
        return None, "topic belongs to another subject"
    match = CONTEXT.match(stem)
    group = ""
    if match:
        kind, body, question = match.groups()
        if len(body.split()) < (12 if kind.lower() == "passage" else 3) or not question.strip():
            return None, "incomplete shared context"
        group = kind.lower() + ":" + norm(body)
    elif MISSING.search(stem) and not q["image_url"]:
        return None, "missing shared context or image"
    if q["image_url"]:
        if not q["image_url"].startswith("https://"):
            return None, "invalid image"
        if not group:
            group = "image:" + q["image_url"]
    detected = aptitude_section(stem, opts)
    if (
        slug == VERBAL
        and not group.startswith("passage:")
        and (
            (detected in (QUANT, ANALYTICAL) and "__" not in stem)
            or MATH.search(stem)
            or all(re.match(r"^[+-]?\d", o) for o in opts)
        )
    ):
        return None, "possible non-verbal question"
    if (
        slug in (QUANT, ANALYTICAL)
        and (detected == VERBAL or "::" in stem)
        and not re.search(r"next (?:letter|term|number)", stem, re.I)
    ):
        return None, "possible verbal question"
    if slug == QUANT and detected == ANALYTICAL and not MATH.search(stem):
        return None, "possible analytical question"
    if slug == ANALYTICAL and detected != ANALYTICAL and MATH.search(stem):
        return None, "possible calculation"
    if slug == QUANT and re.search(
        r"\b(integral|differentiate|derivative|calculus|matrix|determinant|infinite series|unary operation|binary operation|takes two inputs)\b",
        stem,
        re.I,
    ):
        return None, "possible subject mathematics"
    if slug not in (VERBAL, QUANT, ANALYTICAL) and re.search(
        r"synonym of|antonym of|read the passage|most nearly (?:means|opposite)|[a-z]\s*:\s*[a-z]+\s*::",
        stem,
        re.I,
    ):
        return None, "possible verbal question"
    if (
        slug in ("english-verbal", "analytical", "quantitative", "mathematics")
        and not group
        and re.search(
            r"\b(?:photosynthesis|mitochondri\w*|atomic number|periodic table|newton's law|ohm's law|operating system|balance sheet)\b",
            stem,
            re.I,
        )
        and "__" not in stem
    ):
        return None, "possible subject-specific question"
    topic = infer(slug, stem, q["topic"], group)
    if slug == ANALYTICAL and not group and ". " in stem and len(stem.rsplit(". ", 1)[0]) >= 80:
        group = "logic:" + norm(stem.rsplit(". ", 1)[0])
    if group and not group.startswith("passage:") and slug == ANALYTICAL:
        topic = infer(slug, group, None, group)
    style = "group" if group else "blank" if "__" in stem else "direct"
    return Item(
        q["id"],
        slug,
        topic,
        q["difficulty"],
        norm(stem),
        group,
        len(stem.split()),
        len(re.findall(r"[+×÷=*/−]|\d+", stem)),
        style,
    ), None


def audit(rows):
    issues = {}
    items = {}
    groups = defaultdict(list)
    rejected = set()
    for row in rows:
        item, reason = inspect(row)
        if reason:
            issues[row["id"]] = reason
            match = CONTEXT.match(row["stem"].strip())
            if match:
                rejected.add(match[1].lower() + ":" + norm(match[2]))
            if row["image_url"]:
                rejected.add("image:" + row["image_url"])
            continue
        items[item.id] = item
        if item.group:
            groups[item.group].append(item)
    for group, members in groups.items():
        if group in rejected or len({(i.slug, i.topic) for i in members}) > 1:
            for i in members:
                issues[i.id] = "inconsistent or incomplete group"
                items.pop(i.id)
    return items, issues


def profile(items):
    rows = list(items)
    n = max(1, len(rows))
    return dict(
        count=len(rows),
        topics=Counter(i.topic for i in rows),
        difficulty=Counter(i.difficulty for i in rows),
        styles=Counter(i.style for i in rows),
        mean_words=round(sum(i.words for i in rows) / n, 1),
        mean_passage_words=round(
            sum(len(i.group.split()) for i in rows if i.topic == "comprehension")
            / max(1, sum(i.topic == "comprehension" for i in rows)),
            1,
        ),
        mean_numeric_tokens=round(sum(i.operations for i in rows) / n, 1),
    )
