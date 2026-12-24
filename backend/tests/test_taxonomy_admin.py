"""Admin structure tree: add a third test with its sections, categories and subjects."""


async def test_add_a_third_test(admin, other_student):
    # Students cannot change the structure.
    assert (
        await other_student.post("/admin/exams", json={"code": "NAT", "name": "National Aptitude"})
    ).status_code == 403
    # Codes are upper-case letters, digits and dashes.
    assert (
        await admin.post("/admin/exams", json={"code": "nat x", "name": "National Aptitude"})
    ).status_code == 422

    exam = (
        await admin.post("/admin/exams", json={"code": "NAT", "name": "National Aptitude Test"})
    ).json()
    assert exam["code"] == "NAT"
    dup = await admin.post("/admin/exams", json={"code": "NAT", "name": "Again"})
    assert dup.status_code == 409
    assert (
        await admin.patch(f"/admin/exams/{exam['id']}", json={"name": "NAT (NTS)"})
    ).status_code == 200

    sec = (
        await admin.post(
            "/admin/sections", json={"exam_id": exam["id"], "name": "Verbal Reasoning"}
        )
    ).json()
    essay = (
        await admin.post(
            "/admin/sections", json={"exam_id": exam["id"], "name": "Essay", "kind": "essay"}
        )
    ).json()
    assert (
        await admin.patch(f"/admin/sections/{sec['id']}", json={"name": "Verbal"})
    ).status_code == 200

    cat = (
        await admin.post(
            "/admin/categories",
            json={
                "exam_id": exam["id"],
                "code": "NAT-IE",
                "name": "Pre-Engineering",
                "mcq_duration_min": 90,
            },
        )
    ).json()
    subj = (await admin.post("/admin/subjects", json={"name": "Verbal Ability NAT"})).json()

    bp_body = {"category_id": cat["id"], "section_id": sec["id"], "subject_id": subj["id"]}
    # Subjects only go in an MCQ section of the same test.
    assert (
        await admin.post(
            "/admin/blueprints", json={**bp_body, "section_id": essay["id"], "mcq_count": 10}
        )
    ).status_code == 400
    tree = (await admin.get("/admin/taxonomy")).json()
    usat_section = next(s for s in tree["sections"] if s["exam_id"] != exam["id"])
    assert (
        await admin.post(
            "/admin/blueprints", json={**bp_body, "section_id": usat_section["id"], "mcq_count": 5}
        )
    ).status_code == 400

    bp = (await admin.post("/admin/blueprints", json={**bp_body, "mcq_count": 20})).json()
    again = await admin.post("/admin/blueprints", json={**bp_body, "mcq_count": 20})
    assert again.status_code == 409

    tree = (await admin.get("/admin/taxonomy")).json()
    nat = next(e for e in tree["exams"] if e["code"] == "NAT")
    assert nat["name"] == "NAT (NTS)"
    assert any(s["name"] == "Verbal" and s["exam_id"] == nat["id"] for s in tree["sections"])
    assert any(c["code"] == "NAT-IE" for c in tree["categories"])
    assert any(b["id"] == bp["id"] and b["mcq_count"] == 20 for b in tree["blueprints"])
    assert "categories" in tree["counts"] and "bank" in tree["counts"]

    # Students can pick the new test and its category.
    me = await other_student.patch("/me", json={"preferred_category": "NAT-IE"})
    assert me.status_code == 200
    tree = (await admin.get("/admin/taxonomy")).json()
    assert tree["counts"]["categories"][str(cat["id"])]["students"] >= 1

    # Essay topics work for any test, not only HAT and USAT.
    topic = await admin.post(
        "/admin/essay-topics",
        json={"exam": "NAT", "essay_type": "argument", "prompt": "Discuss the role of youth."},
    )
    assert topic.status_code == 201
    unknown = await admin.post(
        "/admin/essay-topics",
        json={"exam": "ZZZ", "essay_type": "argument", "prompt": "Discuss the role of youth."},
    )
    assert unknown.status_code == 404

    assert (await admin.delete(f"/admin/blueprints/{bp['id']}")).status_code == 200
    tree = (await admin.get("/admin/taxonomy")).json()
    assert all(b["id"] != bp["id"] for b in tree["blueprints"])


async def test_overview_chart_data(admin):
    s = (await admin.get("/admin/stats")).json()
    assert len(s["activity"]) == 14 and all("day" in d and "n" in d for d in s["activity"])
    assert isinstance(s["modes"], list) and isinstance(s["students_by_exam"], list)
    assert sum(e["n"] for e in s["students_by_exam"]) == s["students"]


async def test_overview_bank_status(admin, student, question_bank):
    """Published, draft and archived MCQs are counted separately for each test and subject."""
    tree = (await admin.get("/admin/taxonomy")).json()
    exam = next(e["id"] for e in tree["exams"] if e["code"] == "USAT")
    subject = next(s["id"] for s in tree["subjects"] if s["name"] == "Physics")

    async def physics() -> dict:
        s = (await admin.get("/admin/stats")).json()
        assert sum(r["published"] for r in s["bank_status"]) == s["published"]
        assert sum(r["draft"] for r in s["bank_status"]) == s["drafts"]
        return next(
            r for r in s["bank_status"] if (r["exam_id"], r["subject_id"]) == (exam, subject)
        )

    before = await physics()
    assert before["published"] > 0
    for status in ("draft", "archived"):
        r = await admin.post(
            "/admin/questions",
            json={
                "exam_id": exam,
                "subject_id": subject,
                "stem": f"Bank status check ({status})?",
                "option_a": "1",
                "option_b": "2",
                "option_c": "3",
                "option_d": "4",
                "correct_option": "A",
                "status": status,
            },
        )
        assert r.status_code == 201, r.text
    after = await physics()
    assert after["published"] == before["published"]
    assert after["draft"] == before["draft"] + 1
    assert after["archived"] == before["archived"] + 1
    assert (await student.get("/admin/stats")).status_code == 403
