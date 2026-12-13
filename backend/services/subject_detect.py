"""Work out a question's subject when the admin did not choose one.

1. Section headings in a document ("Quantitative Reasoning", "Section 2: Physics",
   "PART B - ENGLISH") become "Subject: ..." directives for the questions below them.
2. Questions that still have no subject are classified by keywords, choosing only
   among the subjects allowed for the chosen test / category.

Results are imported as drafts, so the admin can correct any guess before publishing.
"""

import re

# slug -> keywords (lower case; matched on word boundaries; multi-word allowed)
KEYWORDS: dict[str, list[str]] = {
    "english-verbal": [
        "synonym", "antonym", "closest in meaning", "opposite in meaning", "meaning of",
        "fill in the blank", "sentence", "grammar", "grammatically", "passage", "word",
        "idiom", "preposition", "tense", "verb", "noun", "adjective", "analogy", "spelling",
        "correct form", "error", "paragraph", "vocabulary",
    ],
    "analytical": [
        "seated", "sits", "arrangement", "arranged", "sequence", "next in the series",
        "pattern", "statement", "conclusion", "assumption", "if all", "some are", "logically",
        "puzzle", "must be true", "could be true", "cannot be true", "left of", "right of",
        "taller than", "older than", "code", "coded", "condition",
    ],
    "quantitative": [
        "percent", "%", "ratio", "average", "profit", "loss", "discount", "interest",
        "speed", "km", "train", "how many", "sum of", "price", "rs", "rupees", "workers",
        "days", "fraction", "number", "integer", "area of", "perimeter",
    ],
    "mathematics": [
        "equation", "derivative", "differentiate", "integral", "integrate", "limit",
        "matrix", "determinant", "log", "sin", "cos", "tan", "function", "polynomial",
        "quadratic", "roots", "slope", "parabola", "circle", "series", "progression",
        "permutation", "combination", "vector", "dy/dx", "f(x)",
    ],
    "physics": [
        "force", "velocity", "acceleration", "momentum", "energy", "work done", "power",
        "newton", "joule", "watt", "current", "voltage", "resistance", "ohm", "magnetic",
        "electric field", "charge", "wave", "frequency", "wavelength", "lens", "mirror",
        "refraction", "gravity", "friction", "pressure", "heat", "temperature", "kinetic",
        "potential", "capacitor", "photon", "nucleus", "radioactive",
    ],
    "chemistry": [
        "atom", "atomic", "molecule", "element", "compound", "reaction", "acid", "base",
        "salt", "ph", "mole", "molar", "bond", "ionic", "covalent", "electron", "oxidation",
        "reduction", "periodic table", "isotope", "valency", "catalyst", "organic",
        "hydrocarbon", "alkane", "alkene", "solution", "gas law", "equilibrium",
    ],
    "biology": [
        "cell", "dna", "rna", "gene", "chromosome", "enzyme", "protein", "photosynthesis",
        "respiration", "organism", "tissue", "organ", "blood", "heart", "kidney", "plant",
        "species", "evolution", "bacteria", "virus", "hormone", "mitosis", "meiosis",
    ],
    "computer-science": [
        "computer", "cpu", "ram", "memory", "binary", "bit", "byte", "algorithm",
        "program", "programming", "software", "hardware", "operating system", "database",
        "sql", "network", "internet", "protocol", "loop", "array", "compiler", "logic gate",
        "data structure", "stack", "queue",
    ],
    "statistics": [
        "mean", "median", "mode", "variance", "standard deviation", "probability",
        "distribution", "sample", "sampling", "regression", "correlation", "hypothesis",
        "frequency distribution", "quartile", "random variable",
    ],
    "economics": [
        "demand", "supply", "inflation", "gdp", "market", "monopoly", "elasticity",
        "national income", "fiscal", "monetary", "tax", "trade", "economy", "utility",
        "consumer", "producer", "unemployment",
    ],
    "accounting": [
        "debit", "credit", "ledger", "journal", "trial balance", "balance sheet",
        "depreciation", "assets", "liabilities", "capital", "accounting", "income statement",
        "bank reconciliation", "partnership",
    ],
    "commerce": [
        "business", "commerce", "insurance", "banking", "marketing", "partnership firm",
        "company", "trade", "wholesale", "retail", "advertising", "cheque",
    ],
    "islamiat-ethics": [
        "quran", "hadith", "prophet", "islam", "islamic", "surah", "salah", "zakat", "hajj",
        "sawm", "caliph", "seerah", "allah", "ethics", "madinah", "makkah",
    ],
    "pakistan-studies": [
        "pakistan", "quaid", "jinnah", "allama iqbal", "constitution", "lahore resolution",
        "partition", "1947", "province", "indus", "punjab", "sindh", "balochistan",
        "khyber", "muslim league",
    ],
    "general-knowledge": [
        "capital of", "largest", "longest", "highest", "united nations", "world",
        "country", "currency", "invented", "discovered", "olympics", "president of",
        "headquarters", "continent", "ocean",
    ],
}

_PATTERNS = {
    slug: [re.compile(r"(?<![a-z0-9])" + re.escape(k) + r"(?![a-z0-9])") for k in words]
    for slug, words in KEYWORDS.items()
}

_HEADING_PREFIX = re.compile(
    r"^(?:section|part|paper|unit)\s*[-:#]?\s*(?:\d+|[ivx]+|[a-e])?\s*[-:.)]?\s*", re.IGNORECASE
)
_QUESTION_OR_OPTION = re.compile(r"^(?:q(?:uestion)?\.?\s*)?\d+\s*[.):\-]|^\(?[a-d][).:\-]\s", re.IGNORECASE)


# Rules for the three aptitude sections (HAT and USAT), checked in order. They look at
# what a question asks, not at loose words: "number" or "statement" appear everywhere.
_I = re.IGNORECASE
_V_FIRST = re.compile(r"passage|the author", _I)
_ANALOGY = re.compile(r"[A-Z]+ : [A-Z]+ ::")
_ANALYTICAL = re.compile(
    r"weaken|strengthen|assumption|argument|conclusion|logically follow|must be true|could be true"
    r"|cannot be true|must be false|statements?:|conditions?:|syllogism|seated|sitting|numbered"
    r"|different cities|can be inferred|adjacent countries|cannot share|next to each other"
    r"|comes before|comes immediately|one-way|circuit|which statement"
    r"|in (?:position|place|turn|slot|page)s? [0-9]",
    _I,
)
_Q_FIRST = re.compile(r"is an? _+ number|sqrt|clock|angle|degrees", _I)
_BLANK = re.compile(r"_{3,}")
_MATHS_SIGN = re.compile(r"[=^]")
_NOT_GRAMMAR = re.compile(r"property|is called|probability", _I)
_NUMERIC_OPTION = re.compile(r"[0-9=^+∩∪]")
_VERBAL = re.compile(
    r"synonym|antonym|opposite in meaning|closest in meaning|similar in meaning|meaning of"
    r"|correctly spelled|misspell|idiom|grammatically",
    _I,
)
_QUANT = re.compile(
    r"[=^√%]|[0-9]|log|variance|median|ratio|proportion|speed|percent|average|subset|universal set"
    r"|property|equation|value of|area|perimeter|triangle|interest|profit|probability",
    _I,
)


def aptitude_section(stem: str, options: list[str]) -> str | None:
    """'english-verbal', 'analytical' or 'quantitative' for an aptitude MCQ, None if unclear."""
    opts = "".join(o or "" for o in options)
    if _V_FIRST.search(stem) or _ANALOGY.search(stem):
        return "english-verbal"
    if _ANALYTICAL.search(stem):
        return "analytical"
    if _Q_FIRST.search(stem):
        return "quantitative"
    if (
        _BLANK.search(stem)
        and not _MATHS_SIGN.search(stem)
        and not _NOT_GRAMMAR.search(stem)
        and not _NUMERIC_OPTION.search(opts)
    ):
        return "english-verbal"
    if _VERBAL.search(stem):
        return "english-verbal"
    if _QUANT.search(stem):
        return "quantitative"
    return None


def classify(text: str, allowed: dict[str, int], stem: str | None = None, options: list[str] | None = None) -> int | None:
    """Best subject id for `text` among `allowed` (slug -> id). None if nothing matched.

    With `stem` and `options`, the aptitude rules decide first between verbal, analytical
    and quantitative, when that section is allowed.
    """
    if not allowed:
        return None
    if stem is not None:
        section = aptitude_section(stem, options or [])
        if section in allowed:
            return allowed[section]
    low = text.lower()
    best, best_score = None, 0
    for slug, sid in allowed.items():
        score = sum(1 for p in _PATTERNS.get(slug, []) if p.search(low))
        if score > best_score:
            best, best_score = sid, score
    return best


def headings_to_directives(text: str, resolve) -> str:
    """Turn stand-alone section-heading lines into 'Subject: <heading>' lines.

    `resolve(name) -> subject_id | None` decides whether a heading names a subject.
    """
    out = []
    for raw in text.split("\n"):
        line = raw.strip()
        if 2 < len(line) <= 70 and not _QUESTION_OR_OPTION.match(line):
            name = _HEADING_PREFIX.sub("", line).strip(" :-.").strip()
            name = re.sub(r"\(\s*\d+\s*(?:mcqs?|questions?|marks?)\s*\)$", "", name, flags=re.IGNORECASE).strip()
            if name and len(name.split()) <= 6 and resolve(name) is not None:
                out.append(f"Subject: {name}")
                continue
        out.append(raw)
    return "\n".join(out)
