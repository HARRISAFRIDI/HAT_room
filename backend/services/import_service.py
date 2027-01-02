"""Bulk MCQ import from CSV / XLSX / PDF / DOCX / TXT. Rows are validated, then bulk-inserted
as drafts. Purpose "bank" feeds practice, quizzes and mocks; purpose "past_paper" also creates a
solvable past paper (a mock_tests row with kind='past_paper') for one category.

Subject is optional: section headings and keywords decide it, among the subjects of the chosen
category (or test).

Questions that repeat are skipped: same test and subject, same question text and picture, and the
same right answer (the wrong options may differ). A past paper keeps its full length instead: it
links the question already on the site, so no second copy is made."""

import csv
import io
import re
import secrets
from datetime import UTC, date, datetime, time

from sqlalchemy import Text, cast, func, insert, select
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.ext.asyncio import AsyncSession

from core.errors import bad_request
from models import MockTest, MockTestQuestion, Question, Topic, User
from services import document_parser, past_paper_rules, subject_detect
from services import taxonomy as taxonomy_cache
from services.audit import audit
from services.taxonomy import Taxonomy, get_taxonomy
from utils.text import slugify

MAX_ROWS = 5000

HEADER_ALIASES = {
    "exam": "exam",
    "test": "exam",
    "subject": "subject",
    "topic": "topic",
    "question": "stem",
    "stem": "stem",
    "questiontext": "stem",
    "optiona": "option_a",
    "a": "option_a",
    "optionb": "option_b",
    "b": "option_b",
    "optionc": "option_c",
    "c": "option_c",
    "optiond": "option_d",
    "d": "option_d",
    "correct": "correct",
    "correctoption": "correct",
    "answer": "correct",
    "correctanswer": "correct",
    "explanation": "explanation",
    "solution": "solution",
    "difficulty": "difficulty",
    "marks": "marks",
    "source": "source",
    "imageurl": "image_url",
    "image": "image_url",
}

SUBJECT_ALIASES = {
    "english": "english-verbal",
    "verbal": "english-verbal",
    "englishverbal": "english-verbal",
    "verbalreasoning": "english-verbal",
    "verbalreasoningenglish": "english-verbal",
    "analytical": "analytical",
    "analyticalreasoning": "analytical",
    "quantitative": "quantitative",
    "quant": "quantitative",
    "quantitativereasoning": "quantitative",
    "quantitativereasoningmathematics": "quantitative",
    "math": "mathematics",
    "maths": "mathematics",
    "cs": "computer-science",
    "computer": "computer-science",
    "islamiat": "islamiat-ethics",
    "ethics": "islamiat-ethics",
    "islamiatethics": "islamiat-ethics",
    "pakstudies": "pakistan-studies",
    "pakistanstudies": "pakistan-studies",
    "gk": "general-knowledge",
    "stats": "statistics",
}


def _key(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", s.lower())


def _rows_from_csv(data: bytes) -> list[dict]:
    text = None
    for enc in ("utf-8-sig", "cp1252"):  # Excel often writes BOM / Windows-1252
        try:
            text = data.decode(enc)
            break
        except UnicodeDecodeError:
            continue
    if text is None:
        raise bad_request("Could not read the file. Save it as CSV (UTF-8).")
    reader = csv.reader(io.StringIO(text))
    return _rows_from_matrix(list(reader))


def _rows_from_xlsx(data: bytes) -> list[dict]:
    from openpyxl import load_workbook  # lazy: only admins importing pay this cost

    try:
        wb = load_workbook(io.BytesIO(data), read_only=True, data_only=True)
    except Exception as exc:  # noqa: BLE001
        raise bad_request("Could not read the Excel file.") from exc
    ws = wb.worksheets[0]
    matrix = [
        ["" if c is None else str(c) for c in row] for row in ws.iter_rows(values_only=True)
    ]
    wb.close()
    return _rows_from_matrix(matrix)


def _rows_from_matrix(matrix: list[list[str]]) -> list[dict]:
    if not matrix:
        raise bad_request("The file is empty.")
    headers = [HEADER_ALIASES.get(_key(h), "") for h in matrix[0]]
    missing = {"stem", "option_a", "option_b", "option_c", "option_d", "correct"} - set(
        headers
    )
    if missing:
        raise bad_request(
            "Missing required columns: " + ", ".join(sorted(missing)),
            "invalid_template",
        )
    rows = []
    for line in matrix[1:]:
        if not any((c or "").strip() for c in line):
            continue
        rows.append(
            {h: (line[i] if i < len(line) else "").strip() for i, h in enumerate(headers) if h}
        )
    if len(rows) > MAX_ROWS:
        raise bad_request(f"Too many rows ({len(rows)}). The limit is {MAX_ROWS} per file.")
    return rows


def _parse_correct(v: str) -> str | None:
    v = v.strip().upper().replace("OPTION", "").strip(" .)(")
    return {"1": "A", "2": "B", "3": "C", "4": "D"}.get(v, v) if v else None


def _resolve_subject(t: Taxonomy, raw: str) -> int | None:
    k = _key(raw)
    if not k:
        return None
    slug = SUBJECT_ALIASES.get(k)
    for s in t.subjects.values():
        if s["slug"] == slug or _key(s["slug"]) == k or _key(s["name"]) == k:
            return s["id"]
    return None


def _allowed_subjects(t: Taxonomy, exam_id: int | None, cat: dict | None) -> dict[str, int]:
    """slug -> id of the subjects a question may belong to (category first, else whole test)."""
    if cat is not None:
        ids = [r["subject_id"] for r in t.blueprint(cat["id"])]
    elif exam_id is not None:
        ids = [
            r["subject_id"]
            for c in t.categories.values()
            if c["exam_id"] == exam_id
            for r in t.blueprint(c["id"])
        ]
    else:
        ids = list(t.subjects)
    return {t.subjects[i]["slug"]: i for i in dict.fromkeys(ids)}


def _section_for(t: Taxonomy, cat: dict, subject_id: int) -> int:
    sid = t.section_of_subject(cat["id"], subject_id)
    if sid is not None:
        return sid
    mcq = [s for s in t.sections.values() if s["exam_id"] == cat["exam_id"] and s["kind"] == "mcq"]
    return min(mcq, key=lambda s: (s["sort_order"], s["id"]))["id"]


def _norm(s: str | None) -> str:
    return " ".join((s or "").split()).lower()


def _repeat_key(q) -> tuple[int, str, str, str]:
    """What makes two questions the same, apart from their subject."""
    return (
        q["exam_id"],
        _norm(q["stem"]),
        (q["image_url"] or "").strip(),
        _norm(q[f"option_{q['correct_option'].lower()}"]),
    )


async def _find_on_site(db: AsyncSession, valid: list[dict]) -> dict[tuple, list]:
    """Questions of any status that share their text with a row of the file, by repeat key."""

    # Finds candidates by text without spaces (much faster than a regex on the whole bank);
    # _repeat_key then decides.
    def norm_sql(col):
        return func.lower(func.translate(col, " \t\r\n\u00a0", ""))

    if not valid:
        return {}
    texts = select(
        func.unnest(cast(list({v["stem"] for v in valid}), ARRAY(Text))).label("stem")
    ).subquery()
    stmt = select(
        Question.id,
        Question.exam_id,
        Question.subject_id,
        Question.status,
        Question.stem,
        Question.image_url,
        Question.option_a,
        Question.option_b,
        Question.option_c,
        Question.option_d,
        Question.correct_option,
    ).where(
        Question.exam_id.in_({v["exam_id"] for v in valid}),
        norm_sql(Question.stem).in_(select(norm_sql(texts.c.stem))),
    )
    if not any(v["_auto"] for v in valid):
        stmt = stmt.where(Question.subject_id.in_({v["subject_id"] for v in valid}))
    found: dict[tuple, list] = {}
    order = {"published": 0, "draft": 1, "archived": 2}
    rows = (await db.execute(stmt)).mappings().all()
    for q in sorted(rows, key=lambda q: (order[q["status"]], q["id"])):
        found.setdefault(_repeat_key(q), []).append(q)
    return found


async def find_repeat(db: AsyncSession, question: dict):
    """The question already on the site (same test and subject) that this one repeats, or None."""
    row = {**question, "_auto": False}
    return next(iter((await _find_on_site(db, [row])).get(_repeat_key(row), [])), None)


async def _drop_repeats(
    db: AsyncSession, valid: list[dict], *, is_paper: bool
) -> tuple[list[dict], list[dict]]:
    """Split rows into those to use and those skipped. In a past paper, a question already on the
    site is kept and gets its id in `_existing`."""
    on_site = await _find_on_site(db, valid)
    seen: dict[tuple, list[dict]] = {}
    kept: list[dict] = []
    skipped: list[dict] = []
    for v in valid:
        key = _repeat_key(v)
        earlier = seen.setdefault(key, [])
        # A detected subject is only a guess, so it does not make a question a different one.
        if any(is_paper or v["_auto"] or e["_auto"] or e["subject_id"] == v["subject_id"] for e in earlier):
            skipped.append({"row": v["_row"], "stem": v["stem"][:160], "reason": "repeated in this file"})
            continue
        earlier.append(v)
        same = [q for q in on_site.get(key, []) if v["_auto"] or q["subject_id"] == v["subject_id"]]
        if is_paper:
            # Archived questions are hidden from papers, so those need a fresh copy.
            v["_existing"] = next((q["id"] for q in same if q["status"] != "archived"), None)
        elif same:
            q = same[0]
            state = "" if q["status"] == "published" else f", {q['status']}"
            skipped.append(
                {
                    "row": v["_row"],
                    "stem": v["stem"][:160],
                    "reason": f"already on the site (question {q['id']}{state})",
                }
            )
            continue
        kept.append(v)
    return kept, skipped


async def run_import(
    db: AsyncSession,
    admin: User,
    *,
    filename: str,
    data: bytes,
    default_exam: str | None,
    dry_run: bool,
    create_topics: bool,
    skip_invalid: bool,
    default_subject: str | None = None,
    default_topic: str | None = None,
    answer_filename: str | None = None,
    answer_data: bytes | None = None,
    category: str | None = None,
    purpose: str = "bank",
    paper_title: str | None = None,
    paper_year: int | None = None,
    paper_duration: int | None = None,
    paper_date: date | None = None,
    paper_time: time | None = None,
    publish: bool = False,
) -> dict:
    name = filename.lower()
    warnings: list[str] = []
    is_document = name.endswith(document_parser.DOC_EXTENSIONS)
    t = await get_taxonomy(db)
    cat = None
    if category:
        cat = t.category(category)
        default_exam = t.exams[cat["exam_id"]]["code"]
    if purpose == "past_paper":
        if cat is None:
            raise bad_request("Choose the category this past paper belongs to.")
        if not (paper_title or "").strip():
            raise bad_request("Give the past paper a title, for example 'HAT-ENGINEERING (MS, MPhil, PhD) Past Paper 2024'.")
        past_paper_rules.check(paper_title, paper_year, paper_date)
    exam_for_scope = t.exam_by_code.get((default_exam or "").upper())
    allowed = _allowed_subjects(t, exam_for_scope["id"] if exam_for_scope else None, cat)
    if default_subject and _resolve_subject(t, default_subject) is None:
        raise bad_request(f"Unknown subject '{default_subject}'.")

    if name.endswith(".csv"):
        rows = _rows_from_csv(data)
    elif name.endswith(".xlsx"):
        rows = _rows_from_xlsx(data)
    elif is_document:
        text = document_parser.extract_text(filename, data)
        if not default_subject:
            text = subject_detect.headings_to_directives(text, lambda n: _resolve_subject(t, n))
        questions, warnings = document_parser.parse_mcqs(text)
        if answer_data and answer_filename:
            key = document_parser.answer_key_from_text(
                document_parser.extract_text(answer_filename, answer_data)
            )
            filled = 0
            for q in questions:
                if q["number"] in key and not q["answer"]:
                    q["answer"] = key[q["number"]]
                    filled += 1
            warnings.append(f"Answer sheet: {len(key)} answers read, {filled} applied.")
        if not questions:
            raise bad_request(
                "No questions were found. Number each question (1. 2. ...) and label options A) B) C) D).",
                "no_questions_found",
            )
        rows = document_parser.to_import_rows(questions, default_exam, default_subject, default_topic)
        if len(rows) > MAX_ROWS:
            raise bad_request(f"Too many questions ({len(rows)}). The limit is {MAX_ROWS} per file.")
    else:
        raise bad_request("Upload a .csv, .xlsx, .pdf, .docx, .doc or .txt file.")

    topic_index = {(tp["subject_id"], _key(tp["name"])): tp["id"] for tp in t.topics.values()}
    new_topics: dict[tuple[int, str], str] = {}
    errors: list[dict] = []
    valid: list[dict] = []
    fallback_id = None
    if cat is not None and t.blueprint(cat["id"]):
        fallback_id = max(t.blueprint(cat["id"]), key=lambda b: b["mcq_count"])["subject_id"]
    elif allowed:
        fallback_id = next(iter(allowed.values()))

    for n, r in enumerate(rows, start=2):  # row 1 is the header
        if is_document:
            n = r.get("_number", n)
        problems = []
        exam_code = (default_exam if cat else (r.get("exam") or default_exam) or "").upper()
        exam = t.exam_by_code.get(exam_code)
        if exam is None:
            problems.append("exam must be HAT or USAT")
        raw_subject = (r.get("subject") or default_subject or "").strip()
        subject_id = _resolve_subject(t, raw_subject)
        auto = no_clue = False
        if subject_id is None and raw_subject:
            problems.append(f"unknown subject '{raw_subject}'")
        elif subject_id is not None and cat is not None and subject_id not in allowed.values():
            problems.append(f"{t.subjects[subject_id]['name']} is not part of {cat['name']}")
        elif subject_id is None:
            blob = " ".join(r.get(f, "") for f in ("stem", "option_a", "option_b", "option_c", "option_d"))
            subject_id = subject_detect.classify(
                blob,
                allowed,
                stem=r.get("stem", ""),
                options=[r.get(f, "") for f in ("option_a", "option_b", "option_c", "option_d")],
            )
            auto = True
            if subject_id is None:
                subject_id = fallback_id
                if subject_id is None:
                    problems.append("no subject: choose one or add a 'Subject:' line")
                no_clue = True
        for f in ("stem", "option_a", "option_b", "option_c", "option_d"):
            if not r.get(f):
                problems.append(f"{f.replace('_', ' ')} is empty")
        correct = _parse_correct(r.get("correct", ""))
        if correct not in ("A", "B", "C", "D"):
            problems.append(
                "no correct answer found (add 'Answer: B' or an answer key)"
                if is_document
                else "correct must be A, B, C or D"
            )
        difficulty = (r.get("difficulty") or "medium").lower()
        if difficulty not in ("easy", "medium", "hard"):
            problems.append("difficulty must be easy, medium or hard")
        try:
            marks = int(float(r.get("marks") or 1))
            if not 1 <= marks <= 10:
                raise ValueError
        except ValueError:
            problems.append("marks must be a number from 1 to 10")
            marks = 1

        topic_id = None
        topic_name = r.get("topic", "")
        if topic_name and subject_id is not None:
            topic_id = topic_index.get((subject_id, _key(topic_name)))
            if topic_id is None:
                if create_topics:
                    new_topics[(subject_id, _key(topic_name))] = topic_name
                else:
                    problems.append(f"unknown topic '{topic_name}'")

        if problems:
            label = f"Q{n}" if is_document else n
            errors.append({"row": label, "message": "; ".join(problems)})
            continue
        valid.append(
            {
                "exam_id": exam["id"],  # type: ignore[index]
                "subject_id": subject_id,
                "topic_id": topic_id,
                "_topic_key": (subject_id, _key(topic_name)) if topic_name else None,
                "stem": r["stem"],
                "option_a": r["option_a"],
                "option_b": r["option_b"],
                "option_c": r["option_c"],
                "option_d": r["option_d"],
                "correct_option": correct,
                "explanation": r.get("explanation") or None,
                "solution": r.get("solution") or None,
                "difficulty": difficulty,
                "marks": marks,
                "source": r.get("source") or (paper_title.strip() if purpose == "past_paper" and paper_title else None),
                "image_url": r.get("image_url") or None,
                "_auto": auto,
                "_no_clue": no_clue,
                "_row": f"Q{n}" if is_document else n,
                "_existing": None,
            }
        )

    valid, skipped = await _drop_repeats(db, valid, is_paper=purpose == "past_paper")
    reused = sum(v["_existing"] is not None for v in valid)
    used_topics = {v["_topic_key"] for v in valid if v["_existing"] is None}
    new_topics = {k: name for k, name in new_topics.items() if k in used_topics}
    fallback = sum(v["_no_clue"] for v in valid)
    guessed = sum(v["_auto"] for v in valid) - fallback

    if guessed:
        warnings.append(f"Subject was detected automatically for {guessed} question(s). Check them in the preview.")
    if fallback:
        warnings.append(
            f"{fallback} question(s) had no clear subject and were put under "
            f"{t.subjects[fallback_id]['name']}. You can change them after import."
        )
    by_subject: dict[int, int] = {}
    for v in valid:
        by_subject[v["subject_id"]] = by_subject.get(v["subject_id"], 0) + 1

    summary = {
        "total_rows": len(rows),
        "valid": len(valid),
        "invalid": len(errors),
        "errors": errors[:200],
        "skipped": len(skipped),
        "skipped_rows": skipped[:200],
        "reused": reused,
        "new_topics": sorted({v for v in new_topics.values()}),
        "warnings": warnings,
        "kind": "document" if is_document else "sheet",
        "purpose": purpose,
        "subjects": [
            {"name": t.subjects[sid]["name"], "count": c}
            for sid, c in sorted(by_subject.items(), key=lambda x: -x[1])
        ],
        "preview": [
            {
                "stem": v["stem"][:300],
                "subject": t.subjects[v["subject_id"]]["name"],
                "auto": v["_auto"],
                "options": {k: v[f"option_{k.lower()}"][:160] for k in "ABCD"},
                "correct": v["correct_option"],
                "explanation": (v["explanation"] or "")[:200] or None,
            }
            for v in valid[:5]
        ],
        "batch": None,
        "inserted": 0,
        "paper_id": None,
    }
    if dry_run or not valid:
        return summary
    if errors and not skip_invalid:
        raise bad_request(
            f"{len(errors)} row(s) have errors. Fix them or choose 'skip invalid rows'.",
            "import_has_errors",
            summary,
        )

    # Create missing topics in one bulk insert, then map ids.
    if new_topics:
        stmt = pg_insert(Topic).values(
            [
                {"subject_id": sid, "name": name, "slug": slugify(name)}
                for (sid, _), name in new_topics.items()
            ]
        )
        stmt = stmt.on_conflict_do_update(
            constraint="uq_topics_subject_slug",
            set_={"is_active": True, "name": stmt.excluded.name},
        ).returning(Topic.id, Topic.subject_id, Topic.name)
        created = await db.execute(stmt)
        for tid, sid, tname in created:
            topic_index[(sid, _key(tname))] = tid

    batch = f"imp-{datetime.now(UTC):%Y%m%d%H%M%S}-{secrets.token_hex(2)}"
    payload = []
    for v in valid:
        if v["_existing"] is not None:
            continue
        if v["topic_id"] is None and v["_topic_key"] is not None:
            v["topic_id"] = topic_index.get(v["_topic_key"])
        row = {k: x for k, x in v.items() if not k.startswith("_")}
        payload.append({**row, "status": "draft", "import_batch": batch, "created_by": admin.id})
    paper_id = None
    if purpose == "past_paper":
        new_ids = iter(
            (
                await db.execute(
                    insert(Question).returning(Question.id, sort_by_parameter_order=True), payload
                )
            ).scalars().all()
            if payload
            else []
        )
        ids = [v["_existing"] or next(new_ids) for v in valid]
        paper = MockTest(
            category_id=cat["id"],  # type: ignore[index]
            kind="past_paper",
            title=paper_title.strip(),  # type: ignore[union-attr]
            year=paper_year or (paper_date.year if paper_date else None),
            held_on=paper_date,
            held_time=paper_time,
            duration_min=paper_duration or cat["mcq_duration_min"],  # type: ignore[index]
            question_count=len(ids),
            created_by=admin.id,
            status="published" if publish else "draft",
            published_at=datetime.now(UTC) if publish else None,
        )
        db.add(paper)
        await db.flush()
        await db.execute(
            insert(MockTestQuestion),
            [
                {
                    "mock_test_id": paper.id,
                    "position": i,
                    "question_id": qid,
                    "section_id": _section_for(t, cat, v["subject_id"]),  # type: ignore[arg-type]
                }
                for i, (qid, v) in enumerate(zip(ids, valid, strict=True), start=1)
            ],
        )
        paper_id = paper.id
        audit(db, admin, "past_paper.import", "mock_test", paper.id, {"questions": len(ids), "reused": reused})
    else:
        await db.execute(insert(Question), payload)
    audit(db, admin, "question.import", "question", batch, {"inserted": len(payload), "skipped": len(skipped)})
    await db.commit()
    if new_topics:
        taxonomy_cache.invalidate()
    summary.update(
        batch=batch,
        inserted=len(valid),
        paper_id=paper_id,
        published=bool(publish and paper_id),
    )
    return summary
