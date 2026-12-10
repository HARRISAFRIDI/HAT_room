"""Turn a DOCX / TXT learning document into one or more lessons made of typed blocks.

Writing guide (shown to admins):

    Lesson: Percentages made easy        <- starts a lesson (or a Word "Heading 1" / "# ...")
    Subject: Quantitative Reasoning      <- optional, per lesson
    Summary: Fast ways to solve % MCQs   <- optional

    ## Key idea                           <- section heading (Word "Heading 2" / "## ...")
    Plain paragraphs are explained text.
    - bullet points become a list         (Word bullets too)

    Definition: Percent means "per hundred".
    Tip: 10% of a number = move the decimal one place left.
    Trick: x% of y = y% of x.
    Formula: Percentage change = (new - old) / old x 100
    Remember: ...      Note: ...      Common mistake: ...
    Concept: the one idea to understand first.    Analogy: it is like ...
    Urdu: ایک مختصر جملہ                   <- one Urdu line, shown under the tip/note above it
    Example: What is 15% of 80?
    Solution: 10% = 8, 5% = 4, so 15% = 12.

Example / Solution / Question blocks keep the following paragraphs until the next heading
or label. A Solution right after an Example is shown under it as a worked solution.
"""

import io
import math
import re
import zipfile
from xml.etree import ElementTree

from core.errors import bad_request
from services import document_parser

LESSON_EXTENSIONS = (".docx", ".txt")
MAX_LESSONS = 60

CALLOUTS = {
    "tip": "tip", "tips": "tip", "hint": "tip",
    "trick": "trick", "tricks": "trick", "shortcut": "trick", "short trick": "trick",
    "definition": "definition", "define": "definition", "meaning": "definition",
    "example": "example", "examples": "example", "e.g.": "example", "worked example": "example",
    "solved example": "example",
    "solution": "solution", "answer": "solution", "explanation": "solution", "working": "solution",
    "formula": "formula", "formulas": "formula", "rule": "formula", "rules": "formula",
    "note": "note", "important": "note", "key point": "note", "key points": "note",
    "remember": "remember", "memory trick": "remember",
    "common mistake": "mistake", "mistake": "mistake", "avoid": "mistake", "caution": "mistake",
    "question": "question", "practice": "question", "try this": "question", "q": "question",
    "concept": "concept", "key idea": "concept", "big idea": "concept",
    "analogy": "analogy", "think of it like": "analogy",
}
MULTI = {"example", "solution", "question"}  # keep following paragraphs

_LABEL = re.compile(
    r"^(" + "|".join(sorted((re.escape(k) for k in CALLOUTS), key=len, reverse=True)) + r")"
    r"\s*(\d{1,3})?\s*[:\-–—.)]\s*(.*)$",
    re.IGNORECASE,
)
_LESSON = re.compile(r"^(?:lesson|chapter|topic)\s*\d{0,3}\s*[:\-–.]\s*(.+)$", re.IGNORECASE)
_URDU = re.compile(r"^(?:urdu|اردو)\s*[:\-–—]\s*(.+)$", re.IGNORECASE)
_DIRECTIVE = re.compile(r"^(subject|summary)\s*[:\-]\s*(.+)$", re.IGNORECASE)
_BULLET = re.compile(r"^(?:[-*•▪●–]\s+)(.+)$")
_NUMBERED = re.compile(r"^(?:\d{1,2}|[a-z])[.)]\s+(.+)$")

W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"


def _docx_lines(data: bytes) -> list[str]:
    """Paragraphs as markdown-ish lines: headings -> '#', lists -> '- ', bold -> **x**."""
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            xml = z.read("word/document.xml")
    except (zipfile.BadZipFile, KeyError) as exc:
        raise bad_request("Could not read the Word (.docx) file.") from exc
    root = ElementTree.fromstring(xml)
    lines: list[str] = []
    for p in root.iter(f"{W}p"):
        style = ""
        ppr = p.find(f"{W}pPr")
        is_list = False
        if ppr is not None:
            ps = ppr.find(f"{W}pStyle")
            if ps is not None:
                style = (ps.get(f"{W}val") or "").lower()
            is_list = ppr.find(f"{W}numPr") is not None
        parts: list[str] = []
        for r in p.iter(f"{W}r"):
            txt = "".join(
                (n.text or "") if n.tag == f"{W}t" else " " if n.tag == f"{W}tab" else "\n"
                for n in r
                if n.tag in (f"{W}t", f"{W}tab", f"{W}br")
            )
            if not txt:
                continue
            rpr = r.find(f"{W}rPr")
            b = rpr.find(f"{W}b") if rpr is not None else None
            bold = b is not None and (b.get(f"{W}val") or "true").lower() not in ("0", "false")
            parts.append(f"**{txt.strip()}** " if bold and txt.strip() else txt)
        line = re.sub(r"\*\*\s*\*\*", "", "".join(parts)).strip()
        if not line:
            lines.append("")
            continue
        if style in ("title", "heading1"):
            line = "# " + line.replace("**", "")
        elif style == "heading2":
            line = "## " + line.replace("**", "")
        elif style.startswith("heading"):
            line = "### " + line.replace("**", "")
        elif is_list or style.startswith("listbullet") or style.startswith("listnumber"):
            line = "- " + line
        lines.extend([line, ""])  # paragraphs are separate blocks
    return lines


def extract_lines(filename: str, data: bytes) -> list[str]:
    name = filename.lower()
    if name.endswith(".docx"):
        return _docx_lines(data)
    if name.endswith(".txt"):
        return document_parser.extract_text(filename, data).replace("\r", "").split("\n")
    raise bad_request("Upload a .docx or .txt file for lessons.")


def _new(title: str) -> dict:
    return {"title": title.strip()[:200], "subject": None, "summary": None, "body": []}


def parse(lines: list[str], default_title: str) -> list[dict]:
    lessons: list[dict] = []
    cur = _new(default_title)
    para: list[str] = []
    open_callout: dict | None = None  # callout still collecting paragraphs

    def body() -> list:
        return cur["body"]

    def flush_para():
        nonlocal para
        if not para:
            return
        text = " ".join(para).strip()
        para = []
        if not text:
            return
        if open_callout is not None:
            open_callout["text"] += "\n" + text
        else:
            body().append({"t": "p", "text": text})

    def close():
        nonlocal open_callout
        flush_para()
        open_callout = None

    def start_lesson(title: str):
        nonlocal cur
        close()
        if cur["body"]:
            lessons.append(cur)
        subject = cur["subject"]  # later lessons keep the subject unless they set their own
        cur = _new(title)
        cur["subject"] = subject

    for raw in lines:
        line = raw.strip().replace(" ", " ").replace("�", "-")
        if not line:
            flush_para()
            if open_callout is not None and open_callout["kind"] not in MULTI:
                open_callout = None
            continue

        m = _LESSON.match(line.replace("**", ""))
        if line.startswith("# ") or m:
            start_lesson(line[2:] if line.startswith("# ") else m.group(1))  # type: ignore[union-attr]
            continue
        m = _DIRECTIVE.match(line.replace("**", ""))
        if m and not para and open_callout is None:
            cur[m.group(1).lower()] = m.group(2).strip()
            continue
        if line.startswith("#"):
            close()
            level = len(line) - len(line.lstrip("#"))
            body().append({"t": "h3" if level >= 3 else "h", "text": line.lstrip("#").strip()})
            continue

        plain = line.replace("**", "")
        m = _URDU.match(plain)
        if m:  # an Urdu line belongs to the callout just above it
            close()
            prev = body()[-1] if body() else None
            if prev and prev["t"] == "callout" and "ur" not in prev:
                prev["ur"] = m.group(1).strip()
            else:
                body().append({"t": "p", "text": m.group(1).strip()})
            continue
        m = _LABEL.match(plain)
        if m:
            close()
            kind = CALLOUTS[m.group(1).lower()]
            text = m.group(3).strip()
            prev = body()[-1] if body() else None
            if kind == "solution" and prev and prev.get("kind") in ("example", "question") and "solution" not in prev:
                prev["solution"] = text
                open_callout = _SolutionProxy(prev)
            else:
                block = {"t": "callout", "kind": kind, "text": text}
                body().append(block)
                open_callout = block
            continue

        mb = _BULLET.match(line) or (_NUMBERED.match(line) if open_callout is None else None)
        if mb and open_callout is None:
            flush_para()
            kind = "ol" if _NUMBERED.match(line) and not _BULLET.match(line) else "ul"
            prev = body()[-1] if body() else None
            if prev and prev["t"] == kind:
                prev["items"].append(mb.group(1).strip())
            else:
                body().append({"t": kind, "items": [mb.group(1).strip()]})
            continue
        if open_callout is not None and (mb or _NUMBERED.match(line)):
            flush_para()
            open_callout["text"] += ("\n• " + mb.group(1).strip()) if mb else ("\n" + line)
            continue
        para.append(line)

    close()
    if cur["body"]:
        lessons.append(cur)
    out = []
    for les in lessons:
        for b in les["body"]:
            if b.get("t") == "callout":
                b["text"] = b["text"].strip()
        words = sum(len(_block_text(b).split()) for b in les["body"])
        if not les["summary"]:
            first = next((b["text"] for b in les["body"] if b["t"] == "p"), "")
            les["summary"] = (first[:197] + "...") if len(first) > 200 else (first or None)
        les["minutes"] = max(1, math.ceil(words / 180))
        les["words"] = words
        if les["body"]:
            out.append(les)
    if not out:
        raise bad_request("No lesson content was found in this file.", "no_lessons_found")
    if len(out) > MAX_LESSONS:
        raise bad_request(f"Too many lessons in one file ({len(out)}). The limit is {MAX_LESSONS}.")
    return out


class _SolutionProxy(dict):
    """Lets following paragraphs append to an example's solution."""

    def __init__(self, target: dict):
        super().__init__(kind="solution")
        self._target = target

    def __getitem__(self, k):
        if k == "text":
            return self._target["solution"]
        return super().__getitem__(k)

    def __setitem__(self, k, v):
        if k == "text":
            self._target["solution"] = v
        else:
            super().__setitem__(k, v)


def _block_text(b: dict) -> str:
    if b["t"] in ("ul", "ol"):
        return " ".join(b["items"])
    return b.get("text", "") + " " + b.get("solution", "")
