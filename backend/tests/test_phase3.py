"""Import by test/category with optional subject, past papers, Learn lessons."""

from services import lesson_parser, subject_detect

PAPER = """5. If all roses are flowers and some flowers fade, which statement must be true?
A) All roses fade B) Some roses fade C) No conclusion about roses D) No flowers fade
Answer: C

SECTION 1: ENGLISH
1. Choose the word closest in meaning to CANDID.
A) frank B) shy C) angry D) late
Answer: A

2. Fill in the blank: She ___ to school every day.
A) go B) goes C) going D) gone
Answer: B

Quantitative Reasoning
3. What is 20% of 150?
A) 20 B) 25 C) 30 D) 35
Answer: C

4. A train covers 120 km in 2 hours. Its average speed is
A) 40 km/h B) 50 km/h C) 60 km/h D) 70 km/h
Answer: C

"""

LESSON = """Subject: Quantitative Reasoning
Lesson: Percentages made easy
Summary: Fast ways to solve percentage MCQs.

Percent means per hundred.

## Key ideas
Definition: Percent means "out of 100".
Tip: 10% of a number = move the decimal one place left.
Trick: x% of y = y% of x.
Formula: Percentage change = (new - old) / old x 100

- Increase by 20% = multiply by 1.2
- Decrease by 20% = multiply by 0.8

Example: What is 15% of 80?
Solution: 10% = 8 and 5% = 4.
1. Add them
2. 8 + 4 = 12

Common mistake: A 20% rise then a 20% fall is not 0%.

Lesson: Ratio basics
Tip: Write a ratio as parts of a whole.
"""


def test_classify_and_headings():
    allowed = {"english-verbal": 1, "quantitative": 3, "analytical": 2}
    assert subject_detect.classify("Choose the synonym of the word", allowed) == 1
    assert subject_detect.classify("What is 20% of the price in rupees?", allowed) == 3
    assert subject_detect.classify("zzz", allowed) is None
    out = subject_detect.headings_to_directives("PART B - Physics\n1. x", lambda n: 9 if n.lower() == "physics" else None)
    assert out.splitlines()[0] == "Subject: Physics"


def test_lesson_parser_blocks():
    lessons = lesson_parser.parse(LESSON.split("\n"), "x")
    assert [les["title"] for les in lessons] == ["Percentages made easy", "Ratio basics"]
    first = lessons[0]
    assert first["subject"] == "Quantitative Reasoning" and lessons[1]["subject"] == "Quantitative Reasoning"
    kinds = [b.get("kind", b["t"]) for b in first["body"]]
    assert kinds == ["p", "h", "definition", "tip", "trick", "formula", "ul", "example", "mistake"]
    ex = first["body"][7]
    assert ex["text"] == "What is 15% of 80?" and ex["solution"].endswith("2. 8 + 4 = 12")


def test_lesson_parser_urdu_line_joins_the_callout_above():
    text = "Lesson: Tenses\nConcept: Time words decide the tense.\nTip: Find the time word first.\nUrdu: پہلے وقت بتانے والا لفظ تلاش کریں۔\nAnalogy: Road signs."
    body = lesson_parser.parse(text.split("\n"), "x")[0]["body"]
    assert [b["kind"] for b in body] == ["concept", "tip", "analogy"]
    assert body[1]["ur"] == "پہلے وقت بتانے والا لفظ تلاش کریں۔" and "ur" not in body[2]


async def test_import_without_subject_and_past_paper(admin, other_student):
    files = {"file": ("paper.txt", PAPER.encode(), "text/plain")}
    # Category picked, no subject: headings + keywords decide.
    r = await admin.post(
        "/admin/questions/import",
        files=files,
        data={"category": "HAT-I", "purpose": "past_paper", "paper_title": "HAT-I Past Paper 2024", "paper_year": "2024", "dry_run": "true"},
    )
    assert r.status_code == 200, r.text
    s = r.json()
    assert s["valid"] == 5 and s["invalid"] == 0
    subjects = [p["subject"] for p in s["preview"]]
    assert subjects[0] == "Analytical Reasoning"  # before any heading: keywords
    assert subjects[1:3] == ["English / Verbal", "English / Verbal"]
    assert subjects[3:5] == ["Quantitative Reasoning", "Quantitative Reasoning"]

    # Past paper needs a title.
    bad = await admin.post("/admin/questions/import", files=files, data={"category": "HAT-I", "purpose": "past_paper", "dry_run": "true"})
    assert bad.status_code == 400

    # A past paper is from an earlier year: never this year or later, by year, date or title.
    from datetime import UTC, datetime

    now = datetime.now(UTC).year
    for extra in (
        {"paper_title": "HAT-I Past Paper", "paper_year": str(now)},
        {"paper_title": "HAT-I Past Paper", "paper_date": f"{now}-03-01"},
        {"paper_title": f"HAT-I Model Paper {now}"},
    ):
        bad = await admin.post(
            "/admin/questions/import",
            files=files,
            data={"category": "HAT-I", "purpose": "past_paper", "dry_run": "true", **extra},
        )
        assert bad.status_code == 400, (extra, bad.text)

    r = await admin.post(
        "/admin/questions/import",
        files={"file": ("paper.txt", PAPER.encode(), "text/plain")},
        data={"category": "HAT-I", "purpose": "past_paper", "paper_title": "HAT-I Past Paper 2024", "paper_year": "2024", "dry_run": "false"},
    )
    s = r.json()
    assert s["inserted"] == 5 and s["paper_id"]
    pid = s["paper_id"]
    papers = (await admin.get("/admin/mock-tests?kind=past_paper")).json()
    assert any(p["id"] == pid and p["year"] == 2024 and p["status"] == "draft" for p in papers)
    assert all(p["id"] != pid for p in (await admin.get("/admin/mock-tests")).json())
    detail = (await admin.get(f"/admin/mock-tests/{pid}")).json()
    assert detail["kind"] == "past_paper" and detail["drafts"] == 5
    edit = await admin.patch(f"/admin/mock-tests/{pid}", json={"year": now + 1})
    assert edit.status_code == 400
    edit = await admin.patch(f"/admin/mock-tests/{pid}", json={"title": f"HAT-I Past Paper {now}"})
    assert edit.status_code == 400

    # Students of the category see it only once published; others never.
    await other_student.patch("/me", json={"preferred_category": "HAT-I"})
    before = (await other_student.get("/past-papers")).json()["papers"]
    assert all(p["id"] != pid for p in before)
    await admin.patch(f"/admin/mock-tests/{pid}", json={"status": "published"})
    pp = (await other_student.get("/past-papers")).json()
    assert [p["attempts"] for p in pp["papers"] if p["id"] == pid] == [0]
    assert len(pp["papers"]) == len(before) + 1

    start = await other_student.post(f"/past-papers/{pid}/start")
    assert start.status_code == 201, start.text
    aid = start.json()["id"]
    again = (await other_student.post(f"/past-papers/{pid}/start")).json()
    assert again["id"] == aid and again["resumed"] is True
    att = (await other_student.get(f"/attempts/{aid}")).json()
    assert att["mode"] == "past_paper" and len(att["questions"]) == 5
    # No peeking at answers during a past paper.
    q1 = att["questions"][0]
    chk = await other_student.post(f"/attempts/{aid}/check/{q1['position']}", json={"selected": "A", "seq": 1})
    assert chk.status_code == 403
    await other_student.post(f"/attempts/{aid}/submit")
    pp = (await other_student.get("/past-papers")).json()
    assert [p["attempts"] for p in pp["papers"] if p["id"] == pid] == [1]
    assert pp["totals"]["solved"] == 1

    # Not visible to another category; mocks list unaffected.
    await other_student.patch("/me", json={"preferred_category": "HAT-II"})
    assert (await other_student.get("/past-papers")).json()["papers"] == []
    assert (await other_student.post(f"/past-papers/{pid}/start")).status_code == 404


async def test_lessons_import_and_learn(admin, other_student):
    files = {"file": ("percent.txt", LESSON.encode(), "text/plain")}
    r = await admin.post("/admin/lessons/import", files=files, data={"exam": "HAT", "dry_run": "true"})
    assert r.status_code == 200, r.text
    assert r.json()["lessons"] == 2 and r.json()["inserted"] == 0
    r = await admin.post(
        "/admin/lessons/import",
        files={"file": ("percent.txt", LESSON.encode(), "text/plain")},
        data={"exam": "HAT", "dry_run": "false"},
    )
    ids = r.json()["created"]
    assert len(ids) == 2

    await other_student.patch("/me", json={"preferred_category": "HAT-I"})
    assert (await other_student.get("/learn")).json()["totals"]["lessons"] == 0  # drafts hidden
    assert (await admin.post("/admin/lessons/publish", json={"ids": ids})).json()["updated"] == 2

    home = (await other_student.get("/learn")).json()
    quant = next(s for s in home["subjects"] if s["name"] == "Quantitative Reasoning")
    assert [x["title"] for x in quant["lessons"]] == ["Percentages made easy", "Ratio basics"]
    assert home["next"]["id"] == ids[0]

    les = (await other_student.get(f"/learn/lessons/{ids[0]}")).json()
    assert les["next"]["id"] == ids[1] and les["prev"] is None and les["position"] == 1
    assert les["body"][0]["t"] == "p" and les["done"] is False
    await other_student.put(f"/learn/lessons/{ids[0]}/done", json={"done": True})
    home = (await other_student.get("/learn")).json()
    assert home["totals"]["done"] == 1 and home["next"]["id"] == ids[1]

    # USAT students don't see HAT lessons.
    await other_student.patch("/me", json={"preferred_category": "USAT-E"})
    assert (await other_student.get(f"/learn/lessons/{ids[0]}")).status_code == 404

    await admin.patch(f"/admin/lessons/{ids[1]}", json={"title": "Ratios", "exam": None})
    assert (await admin.get(f"/admin/lessons/{ids[1]}")).json()["title"] == "Ratios"
    assert (await admin.delete(f"/admin/lessons/{ids[1]}")).status_code == 200


async def test_publish_now_with_date_and_time(admin, other_student):
    r = await admin.post(
        "/admin/questions/import",
        files={"file": ("paper.txt", PAPER.encode(), "text/plain")},
        data={
            "category": "USAT-E", "purpose": "past_paper", "paper_title": "USAT-E Paper Aug",
            "paper_date": "2024-08-11", "paper_time": "09:30", "publish": "true", "dry_run": "false",
        },
    )
    s = r.json()
    assert r.status_code == 200, r.text
    assert s["published"] is True
    await other_student.patch("/me", json={"preferred_category": "USAT-E"})
    paper = next(p for p in (await other_student.get("/past-papers")).json()["papers"] if p["id"] == s["paper_id"])
    assert paper["year"] == 2024 and paper["held_on"] == "2024-08-11" and paper["held_time"].startswith("09:30")

    r = await admin.post(
        "/admin/lessons/import",
        files={"file": ("l.txt", b"Lesson: Kinematics basics\nTip: v = u + at", "text/plain")},
        data={"exam": "USAT", "subject": "physics", "publish": "true", "dry_run": "false"},
    )
    assert r.json()["published"] is True
    home = (await other_student.get("/learn")).json()
    assert any(les["title"] == "Kinematics basics" for sub in home["subjects"] for les in sub["lessons"])


async def test_import_file_size_limits(admin, monkeypatch):
    from services import import_files, storage_service

    # Each file must be under 5 MB.
    big = b"x" * import_files.MAX_FILE_BYTES
    r = await admin.post(
        "/admin/questions/import",
        files={"file": ("big.txt", big, "text/plain")},
        data={"exam": "HAT", "dry_run": "true"},
    )
    assert r.status_code == 400 and "under 5 MB" in r.text
    r = await admin.post("/admin/imports/upload-url", json={"filename": "big.pdf", "size_bytes": len(big)})
    assert r.status_code == 400
    # No file at all.
    r = await admin.post("/admin/questions/import", data={"exam": "HAT", "dry_run": "true"})
    assert r.status_code == 400

    # A file uploaded to storage first is read back by its path and removed after import.
    path = "import/" + "a" * 32 + "/paper.txt"
    deleted = []

    async def fake_download(p, limit):
        assert p == path
        return PAPER.encode()

    async def fake_delete(p):
        deleted.append(p)

    monkeypatch.setattr(storage_service, "download_import", fake_download)
    monkeypatch.setattr(storage_service, "delete_import", fake_delete)
    r = await admin.post("/admin/questions/import", data={"exam": "HAT", "file_path": path, "dry_run": "true"})
    assert r.status_code == 200, r.text
    assert r.json()["valid"] + r.json()["skipped"] == 5 and deleted == []
    r = await admin.post("/admin/questions/import", data={"exam": "HAT", "file_path": path, "dry_run": "false"})
    assert r.status_code == 200, r.text
    assert deleted == [path]

    # Foreign storage paths are refused.
    monkeypatch.undo()
    monkeypatch.setattr(type(storage_service.get_settings()), "storage_enabled", property(lambda s: True))
    r = await admin.post("/admin/lessons/import", data={"exam": "HAT", "file_path": "paper/abc/x.pdf", "dry_run": "true"})
    assert r.status_code == 400


async def test_publish_drafts_all_random_and_percent(admin):
    lines = []
    for i in range(1, 11):
        lines.append(f"{i}. Publish-drafts sample question {i}?\nA) one B) two C) three D) four\nAnswer: B\n")
    body = "\n".join(lines).encode()
    r = await admin.post(
        "/admin/questions/import",
        files={"file": ("drafts.txt", body, "text/plain")},
        data={"exam": "HAT", "subject": "quantitative-reasoning", "dry_run": "false"},
    )
    assert r.status_code == 200, r.text
    batch = r.json()["batch"]

    async def pub(**kw):
        res = await admin.post("/admin/questions/publish-drafts", json={"batch": batch, **kw})
        assert res.status_code == 200, res.text
        return res.json()

    preview = await pub(mode="count", value=3, dry_run=True)
    assert preview == {"matched": 10, "updated": 0, "would_publish": 3}
    assert (await pub(mode="count", value=3))["updated"] == 3  # 7 drafts left
    assert (await pub(mode="percent", value=50))["updated"] == 4  # ceil(7 * 0.5)
    assert (await pub(mode="count", value=99))["updated"] == 3  # capped at what is left
    assert (await pub(mode="all"))["matched"] == 0

    bad = await admin.post("/admin/questions/publish-drafts", json={"mode": "count"})
    assert bad.status_code == 400
    bad = await admin.post("/admin/questions/publish-drafts", json={"mode": "percent", "value": 150})
    assert bad.status_code == 400

    # Past-paper drafts are never published by these bulk options.
    r = await admin.post(
        "/admin/questions/import",
        files={"file": ("pp.txt", PAPER.encode(), "text/plain")},
        data={"category": "HAT-I", "purpose": "past_paper", "paper_title": "Kept fresh", "dry_run": "false"},
    )
    pp_batch = r.json()["batch"]
    res = await admin.post("/admin/questions/publish-drafts", json={"mode": "all", "batch": pp_batch})
    assert res.json()["matched"] == 0


async def test_lessons_stay_in_their_category(admin, other_student):
    """A lesson uploaded for USAT-COM is only shown to USAT-COM, never to USAT-M."""
    body = b"Lesson: Double entry basics\nEvery debit has a credit.\n\nLesson: Exam day plan\nSleep well."
    r = await admin.post(
        "/admin/lessons/import",
        files={"file": ("acc.txt", body, "text/plain")},
        data={"category": "USAT-COM", "subject": "accounting", "publish": "true", "dry_run": "false"},
    )
    assert r.status_code == 200, r.text
    ids = r.json()["created"]
    assert (await admin.get(f"/admin/lessons/{ids[0]}")).json()["category"] == "USAT-COM"

    def titles(home):
        return {les["title"] for sub in home["subjects"] for les in sub["lessons"]}

    await other_student.patch("/me", json={"preferred_category": "USAT-COM"})
    assert {"Double entry basics", "Exam day plan"} <= titles((await other_student.get("/learn")).json())

    await other_student.patch("/me", json={"preferred_category": "USAT-M"})
    assert not {"Double entry basics", "Exam day plan"} & titles((await other_student.get("/learn")).json())
    assert (await other_student.get(f"/learn/lessons/{ids[0]}")).status_code == 404

    # Admin can move a lesson to another category.
    # (its subject must exist in that category too; a general lesson has none)
    await admin.patch(f"/admin/lessons/{ids[1]}", json={"category": "USAT-M", "subject_id": None})
    assert "Exam day plan" in titles((await other_student.get("/learn")).json())
    for i in ids:
        await admin.delete(f"/admin/lessons/{i}")


def _check_learning_path(lessons):
    assert len({les["title"] for les in lessons}) == len(lessons)
    for les in lessons:
        heads = [i for i, b in enumerate(les["body"]) if b["t"] == "h"]
        assert heads and heads[0] == 0, les["title"]
        for i in heads:  # each topic starts with its concept
            assert les["body"][i + 1].get("kind") == "concept", les["title"]
        kinds = {b.get("kind") for b in les["body"]}
        assert {"concept", "example", "tip", "remember", "analogy"} <= kinds, les["title"]
        assert any(b.get("ur") for b in les["body"]), les["title"]


async def test_built_in_lessons_stay_in_their_exam(other_student):
    """The built-in USAT and HAT lessons: every topic follows the learning path, each exam's
    categories see only their own exam's lessons and subjects, and publishing twice updates
    instead of copying."""
    from sqlalchemy import text

    from content import hat, usat
    from db.session import build_engine
    from scripts.seed_lessons import to_sql, upsert
    from tests.conftest import TEST_DB

    usat_lessons, hat_lessons = usat.all_lessons(), hat.all_lessons()
    _check_learning_path(usat_lessons)
    _check_learning_path(hat_lessons)
    assert "BEGIN;" in to_sql(hat) and "'HAT'" in to_sql(hat)

    engine = build_engine(TEST_DB, pool_size=0)
    async with engine.begin() as conn:
        for pack in (usat, hat):
            await upsert(conn, pack)
            await upsert(conn, pack)  # idempotent
        for pack, lessons in ((usat, usat_lessons), (hat, hat_lessons)):
            n = await conn.scalar(
                text("SELECT count(*) FROM lessons WHERE source_name = :s"), {"s": pack.SOURCE}
            )
            assert n == len(lessons)

    usat_titles = {les["title"] for les in usat_lessons}
    hat_titles = {les["title"] for les in hat_lessons}

    def by_title(home):
        return {les["title"]: les for sub in home["subjects"] for les in sub["lessons"]}

    try:
        await other_student.patch("/me", json={"preferred_category": "USAT-M"})
        home = by_title((await other_student.get("/learn")).json())
        assert "Cells, enzymes and energy" in home  # biology
        assert "Synonyms and antonyms" in home  # shared English
        assert "Accounting equation and double entry" not in home
        assert not set(home) & hat_titles
        assert home["Cells, enzymes and energy"]["topics"][0] == "The cell and its organelles"
        lid = home["Cells, enzymes and energy"]["id"]
        detail = (await other_student.get(f"/learn/lessons/{lid}")).json()
        assert any(b.get("ur") for b in detail["body"])

        await other_student.patch("/me", json={"preferred_category": "USAT-COM"})
        home = by_title((await other_student.get("/learn")).json())
        assert "Accounting equation and double entry" in home
        assert "Cells, enzymes and energy" not in home

        for cat in ("HAT-I", "HAT-IV"):
            await other_student.patch("/me", json={"preferred_category": cat})
            home = by_title((await other_student.get("/learn")).json())
            assert not set(home) & usat_titles
            assert hat_titles <= set(home), cat
            syl = home["Syllogisms"]["topics"]
            assert syl == ["All, No and Some statements", "Testing a conclusion"]
    finally:
        async with engine.begin() as conn:
            for pack in (usat, hat):
                await conn.execute(
                    text("DELETE FROM lessons WHERE source_name = :s"), {"s": pack.SOURCE}
                )
        await engine.dispose()
