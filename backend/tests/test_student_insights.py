"""Admin student insights: section visits, list columns, summary charts and the detail page."""


async def test_visit_tracking_and_student_detail(admin, other_student, question_bank):
    me = (await other_student.patch("/me", json={"preferred_category": "USAT-E"})).json()
    sid = me["id"]

    # Visits: unknown areas are refused, repeat visits are counted on one row.
    assert (await other_student.post("/me/visits", json={"area": "admin"})).status_code == 422
    assert (await other_student.post("/me/visits", json={"area": "past_papers"})).status_code == 204
    assert (await other_student.post("/me/visits", json={"area": "past_papers"})).status_code == 204
    assert (await other_student.post("/me/visits", json={"area": "mocks"})).status_code == 204

    # A quiz to give the student scores, subjects and activity.
    qid = (
        await other_student.post(
            "/practice", json={"category": "USAT-E", "mode": "quiz", "count": 5}
        )
    ).json()["id"]
    await other_student.post(f"/attempts/{qid}/check/1", json={"selected": "A", "seq": 1})
    assert (await other_student.post(f"/attempts/{qid}/submit")).status_code == 200

    # Students cannot read the admin views.
    assert (await other_student.get(f"/admin/students/{sid}")).status_code == 403
    assert (await other_student.get("/admin/students/summary")).status_code == 403

    d = (await admin.get(f"/admin/students/{sid}")).json()
    assert d["student"]["exam"] == "USAT" and d["student"]["category"] == "USAT-E"
    assert d["totals"]["attempts"] == 1 and d["totals"]["answered"] == 1
    feats = {f["key"]: f for f in d["features"]}
    assert feats["quizzes"]["count"] == 1
    assert feats["past_papers"]["visits"] == 2 and feats["past_papers"]["count"] == 0
    # Journey starts with the first area opened.
    assert d["journey"][0]["key"] == "past_papers"
    assert {j["key"] for j in d["journey"]} == {"past_papers", "mocks", "quizzes"}
    assert d["visits_tracked"] is True
    assert len(d["activity"]) == 30 and sum(a["answered"] for a in d["activity"]) == 1
    assert len(d["scores"]) == 1 and d["scores"][0]["feature"] == "quizzes"
    assert d["subjects"] and d["recent"][0]["status"] == "submitted"

    assert (
        await admin.get("/admin/students/00000000-0000-0000-0000-000000000000")
    ).status_code == 404

    # List row carries the track, features used and first choice.
    rows = (await admin.get("/admin/students", params={"q": me["email"]})).json()
    assert rows["total"] == 1
    row = rows["items"][0]
    assert row["exam"] == "USAT" and row["category"] == "USAT-E" and row["category_name"]
    assert row["features"] == ["past_papers", "quizzes", "mocks"]  # sidebar order
    assert row["first_feature"] == "past_papers"
    assert row["attempts"] == 1 and row["last_active_at"]

    s = (await admin.get("/admin/students/summary")).json()
    assert s["students"] >= 1 and len(s["signups"]) == 30
    assert {e["exam"] for e in s["by_exam"]} >= {"HAT", "USAT"}
    assert any(c["code"] == "USAT-E" for c in s["by_category"])
    reach = {f["key"]: f["students"] for f in s["features"]}
    assert reach["quizzes"] >= 1 and reach["past_papers"] >= 1
    assert sum(f["count"] for f in s["first_choice"]) <= s["engaged"]
