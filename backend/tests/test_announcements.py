"""Announcements: admins post news and test dates, students see those for their test."""

from datetime import timedelta

from services.announcement_service import _today


def _post(**kw) -> dict:
    return {"kind": "news", "title": "New past papers added", **kw}


async def test_students_see_posts_for_their_test(admin, other_student):
    await other_student.patch("/me", json={"preferred_category": "USAT-E"})
    soon, later = _today() + timedelta(days=5), _today() + timedelta(days=40)
    ids = {}
    for key, body in {
        "all": _post(),
        "hat": _post(exam="HAT", title="HAT only news"),
        "hidden": _post(title="Not ready yet", published=False),
        "later": _post(kind="test_date", exam="USAT", title="USAT later", test_date=str(later)),
        "soon": _post(
            kind="test_date", exam="USAT", title="USAT soon", test_date=str(soon),
            register_by=str(_today()), link_url="https://etc.hec.gov.pk",
        ),
        "past": _post(kind="test_date", title="Old test", test_date=str(_today() - timedelta(days=1))),
        "pinned": _post(title="Read this first", pinned=True),
    }.items():
        r = await admin.post("/admin/announcements", json=body)
        assert r.status_code == 201, r.text
        ids[key] = r.json()["id"]

    data = (await other_student.get("/me/announcements")).json()
    dates = [d["id"] for d in data["test_dates"]]
    news = [n["id"] for n in data["news"]]
    assert dates == [ids["soon"], ids["later"]]
    assert data["test_dates"][0]["days_left"] == 5
    assert data["test_dates"][0]["register_days_left"] == 0
    assert news[0] == ids["pinned"]
    assert ids["all"] in news and ids["past"] in news
    assert ids["hat"] not in news and ids["hidden"] not in news

    # Switching test switches the announcements.
    await other_student.patch("/me", json={"preferred_category": "HAT-I"})
    data = (await other_student.get("/me/announcements")).json()
    assert data["test_dates"] == [] and ids["hat"] in [n["id"] for n in data["news"]]

    # Publishing a hidden post shows it; deleting removes it.
    r = await admin.put(f"/admin/announcements/{ids['hidden']}", json=_post(title="Ready now"))
    assert r.status_code == 200 and r.json()["published_at"]
    data = (await other_student.get("/me/announcements")).json()
    assert "Ready now" in [n["title"] for n in data["news"]]
    for i in ids.values():
        assert (await admin.delete(f"/admin/announcements/{i}")).status_code == 204
    assert (await admin.delete(f"/admin/announcements/{ids['all']}")).status_code == 404


async def test_bad_posts_are_refused(admin, other_student):
    today = _today()
    for body in (
        _post(title="  "),
        _post(kind="test_date"),
        _post(kind="test_date", test_date=str(today), register_by=str(today + timedelta(days=1))),
        _post(link_url="javascript:alert(1)"),
    ):
        assert (await admin.post("/admin/announcements", json=body)).status_code == 422, body
    assert (await admin.post("/admin/announcements", json=_post(exam="ZZZ"))).status_code == 400
    # Students can neither list all posts nor write one.
    assert (await other_student.get("/admin/announcements")).status_code == 403
    assert (await other_student.post("/admin/announcements", json=_post())).status_code == 403
