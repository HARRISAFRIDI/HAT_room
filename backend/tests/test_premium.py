"""Premium: the free plan's limits, the payment request, and super-admin approval."""

import uuid
from datetime import datetime, timedelta

from sqlalchemy import text

from core.config import get_settings

PNG = b"\x89PNG\r\n\x1a\n" + b"\x00" * 64


def _paper(tag: str) -> str:
    return f"""SECTION 1: ENGLISH
1. ({tag}) Choose the word closest in meaning to CANDID.
A) frank B) shy C) angry D) late
Answer: A

Quantitative Reasoning
2. ({tag}) What is 20% of 150?
A) 20 B) 25 C) 30 D) 35
Answer: C
"""


async def _past_paper(admin, title: str) -> int:
    r = await admin.post(
        "/admin/questions/import",
        files={"file": ("p.txt", _paper(uuid.uuid4().hex).encode(), "text/plain")},
        data={
            "category": "HAT-I",
            "purpose": "past_paper",
            "paper_title": title,
            "publish": "true",
            "dry_run": "false",
        },
    )
    assert r.status_code == 200, r.text
    pid = r.json()["paper_id"]
    await admin.patch(f"/admin/mock-tests/{pid}", json={"status": "published"})
    return pid


async def test_free_plan_limits(admin, free_student, question_bank):
    me = (await free_student.get("/me")).json()
    assert me["is_premium"] is False and me["premium_until"] is None
    await free_student.patch("/me", json={"preferred_category": "HAT-I"})

    # Practice: one free subject/section session per category; quizzes stay free.
    ov = (await free_student.get("/categories/HAT-I/overview")).json()
    sec = ov["sections"][0]
    body = {"category": "HAT-I", "mode": "section", "ref_id": sec["id"], "count": 5}
    assert (await free_student.post("/practice", json=body)).status_code == 201
    sub = {**body, "mode": "subject", "ref_id": sec["subjects"][0]["id"]}
    r = await free_student.post("/practice", json=sub)
    assert r.status_code == 402 and r.json()["error"]["code"] == "premium_required"
    assert r.json()["error"]["details"]["feature"] == "practice"
    quiz = {"category": "HAT-I", "mode": "quiz", "count": 5}
    assert (await free_student.post("/practice", json=quiz)).status_code == 201

    # Past papers: one free attempt per category; the started one can still be resumed.
    a = await _past_paper(admin, "Premium test paper A")
    b = await _past_paper(admin, "Premium test paper B")
    pp = (await free_student.get("/past-papers")).json()
    assert pp["access"] == {"free": 1, "used": 0, "left": 1, "premium": False}
    first = await free_student.post(f"/past-papers/{a}/start")
    assert first.status_code == 201, first.text
    assert (await free_student.post(f"/past-papers/{a}/start")).json()["resumed"] is True
    r = await free_student.post(f"/past-papers/{b}/start")
    assert r.status_code == 402 and r.json()["error"]["details"]["feature"] == "past_paper"
    assert (await free_student.get("/past-papers")).json()["access"]["left"] == 0

    status = (await free_student.get("/premium")).json()
    assert status["price"] == 200 and status["days"] == 30
    assert [a["method"] for a in status["accounts"]] == ["NayaPay", "SadaPay"]
    assert all(
        a["account_number"] == get_settings().payment_account_number for a in status["accounts"]
    )
    assert status["usage"]["practice"]["left"] == 0 and status["request"] is None


async def test_free_plan_lessons(free_student):
    from content import hat
    from db.session import build_engine
    from scripts.seed_lessons import upsert
    from tests.conftest import TEST_DB

    engine = build_engine(TEST_DB, pool_size=0)
    async with engine.begin() as conn:
        await upsert(conn, hat)
    free = get_settings().free_lessons_per_subject
    try:
        await free_student.patch("/me", json={"preferred_category": "HAT-II"})
        home = (await free_student.get("/learn")).json()
        assert home["premium"] is False
        for sub in home["subjects"]:
            locks = [les["locked"] for les in sub["lessons"]]
            assert locks == [i >= free for i in range(len(locks))], sub["name"]
        assert home["next"] and not home["next"]["locked"]
        quant = next(s for s in home["subjects"] if s["slug"] == "quantitative")
        locked = quant["lessons"][free]
        detail = (await free_student.get(f"/learn/lessons/{locked['id']}")).json()
        assert detail["locked"] is True
        assert detail["body"] and all(b["t"] == "h" for b in detail["body"])  # topics only
        r = await free_student.put(f"/learn/lessons/{locked['id']}/done", json={"done": True})
        assert r.status_code == 402
        opened = (await free_student.get(f"/learn/lessons/{quant['lessons'][0]['id']}")).json()
        assert opened["locked"] is False and any(b.get("kind") == "example" for b in opened["body"])
    finally:
        async with engine.begin() as conn:
            await conn.execute(
                text("DELETE FROM lessons WHERE source_name = :s"), {"s": hat.SOURCE}
            )
        await engine.dispose()


async def test_payment_request_and_super_admin_approval(admin, free_student, monkeypatch):
    # Only an image is accepted.
    r = await free_student.post(
        "/premium/requests", files={"receipt": ("r.txt", b"not an image", "text/plain")}
    )
    assert r.status_code == 400 and r.json()["error"]["code"] == "receipt_type"

    r = await free_student.post(
        "/premium/requests",
        files={"receipt": ("r.png", PNG, "image/png")},
        data={"transaction_ref": "TX123456", "sender_number": "03001234567"},
    )
    assert r.status_code == 201, r.text
    rid = r.json()["id"]
    assert r.json()["status"] == "pending" and r.json()["amount"] == 200
    # One open request at a time.
    again = await free_student.post(
        "/premium/requests", files={"receipt": ("r.png", PNG, "image/png")}
    )
    assert again.status_code == 409
    assert (await free_student.get("/premium")).json()["request"]["status"] == "pending"

    # Students cannot see the admin list; admins see the request and its receipt.
    assert (await free_student.get("/admin/payments")).status_code == 403
    listing = (await admin.get("/admin/payments?status=pending")).json()
    assert any(i["id"] == rid and i["transaction_ref"] == "TX123456" for i in listing["items"])
    assert listing["counts"]["pending"] >= 1
    receipt = await admin.get(f"/admin/payments/{rid}/receipt")
    assert receipt.status_code == 200 and receipt.content == PNG
    assert receipt.headers["content-type"] == "image/png"

    # A plain admin cannot approve; a super admin can.
    review = {"approve": True}
    assert (await admin.post(f"/admin/payments/{rid}/review", json=review)).status_code == 403
    monkeypatch.setattr(get_settings(), "super_admin_emails", "admin@test.pk")
    r = await admin.post(f"/admin/payments/{rid}/review", json=review)
    assert r.status_code == 200, r.text
    assert (await admin.post(f"/admin/payments/{rid}/review", json=review)).status_code == 409

    me = (await free_student.get("/me")).json()
    assert me["is_premium"] is True and me["premium_until"]
    status = (await free_student.get("/premium")).json()
    assert status["is_premium"] and status["request"]["status"] == "approved"
    reviewed = datetime.fromisoformat(status["request"]["reviewed_at"])
    day = (reviewed + timedelta(hours=5)).date()
    path = f"/admin/finance/approvals?day={day}"
    assert (await free_student.get(path)).status_code == 403
    log = await admin.get(path)
    assert "no-store" in log.headers["cache-control"]
    entry = next(row for row in log.json() if row["id"] == rid)
    assert entry["amount"] == 200
    assert datetime.fromisoformat(entry["approved_at"]) == reviewed

    # Ending premium locks things again.
    r = await admin.post(f"/admin/students/{me['id']}/premium", json={"days": None})
    assert r.status_code == 200 and r.json()["premium_until"] is None
    assert (await free_student.get("/me")).json()["is_premium"] is False

    # A rejected request lets the student try again.
    r = await free_student.post("/premium/requests", files={"receipt": ("r.png", PNG, "image/png")})
    rid2 = r.json()["id"]
    r = await admin.post(
        f"/admin/payments/{rid2}/review", json={"approve": False, "note": "Amount not received"}
    )
    assert r.json()["status"] == "rejected"
    status = (await free_student.get("/premium")).json()
    assert status["request"]["admin_note"] == "Amount not received" and not status["is_premium"]


async def test_super_admin_switches_premium_off_for_everyone(
    admin, free_student, other_student, question_bank, monkeypatch
):
    """Off: every student gets everything free and payments pause. Paid days are kept."""
    from services import premium_service

    await free_student.patch("/me", json={"preferred_category": "HAT-I"})
    a = await _past_paper(admin, "Switch paper A")
    b = await _past_paper(admin, "Switch paper B")
    assert (await free_student.post(f"/past-papers/{a}/start")).status_code == 201
    assert (await free_student.post(f"/past-papers/{b}/start")).status_code == 402
    paid_until = (await other_student.get("/me")).json()["premium_until"]
    assert paid_until is not None

    # Only a super admin can flip it.
    assert (await admin.put("/admin/payments/switch", json={"enabled": False})).status_code == 403
    monkeypatch.setattr(get_settings(), "super_admin_emails", "admin@test.pk")
    try:
        r = await admin.put("/admin/payments/switch", json={"enabled": False})
        assert r.status_code == 200 and r.json() == {"enabled": False}
        assert (await admin.get("/admin/payments")).json()["enabled"] is False

        me = (await free_student.get("/me")).json()
        assert me["premium_enabled"] is False and me["is_premium"] is False
        assert (await free_student.post(f"/past-papers/{b}/start")).status_code == 201
        assert (await free_student.get("/past-papers")).json()["access"]["left"] is None
        home = (await free_student.get("/learn")).json()
        assert not any(les["locked"] for s in home["subjects"] for les in s["lessons"])
        r = await free_student.post(
            "/premium/requests", files={"receipt": ("r.png", PNG, "image/png")}
        )
        assert r.status_code == 409 and r.json()["error"]["code"] == "premium_off"
        # The paying student's days are untouched.
        assert (await other_student.get("/me")).json()["premium_until"] == paid_until

        r = await admin.put("/admin/payments/switch", json={"enabled": True})
        assert r.json() == {"enabled": True}
        assert (await free_student.get("/me")).json()["premium_enabled"] is True
        assert (await free_student.get("/past-papers")).json()["access"]["left"] == 0
        assert (await other_student.get("/me")).json()["premium_until"] == paid_until
    finally:
        premium_service.forget_switch()


async def test_price_steps_preserve_receipts_and_access(admin, free_student, monkeypatch):
    path = "/admin/payments/price"
    change = {"expected_price": 200, "delta": 100}
    assert (await free_student.patch(path, json=change)).status_code == 403
    assert (await admin.patch(path, json=change)).status_code == 403
    monkeypatch.setattr(get_settings(), "super_admin_emails", "admin@test.pk")
    assert (await admin.patch(path, json={**change, "delta": 50})).status_code == 422
    assert (await admin.patch(path, json=change)).json()["price"] == 300
    assert (await admin.patch(path, json=change)).status_code == 409
    assert (await admin.get("/admin/payments")).json()["price"] == 300
    files = {"receipt": ("r.png", PNG, "image/png")}
    stale = await free_student.post("/premium/requests", files=files, data={"expected_price": 200})
    assert stale.status_code == 409
    req = await free_student.post("/premium/requests", files=files, data={"expected_price": 300})
    assert req.json()["amount"] == 300
    down = {"expected_price": 300, "delta": -100}
    assert (await admin.patch(path, json=down)).json()["price"] == 200
    status = (await free_student.get("/premium")).json()
    assert status["price"] == 200 and status["request"]["amount"] == 300
    review = await admin.post(f"/admin/payments/{req.json()['id']}/review", json={"approve": True})
    until = review.json()["premium_until"]
    assert until
    down["expected_price"] = 200
    assert (await admin.patch(path, json=down)).json()["price"] == 100
    down["expected_price"] = 100
    assert (await admin.patch(path, json=down)).status_code == 400
    status = (await free_student.get("/premium")).json()
    assert status["is_premium"] and status["premium_until"] == until
    assert status["price"] == 100 and status["request"]["amount"] == 300
    assert (await admin.patch(path, json={**change, "expected_price": 100})).json()["price"] == 200


async def test_free_paper_settings(admin, free_student, other_student, monkeypatch):
    path = "/admin/payments/past-papers"
    both = {"exam": "both", "limit": 0}
    assert (await admin.put(path, json=both)).status_code == 403
    assert (await free_student.put(path, json=both)).status_code == 403
    monkeypatch.setattr(get_settings(), "super_admin_emails", "admin@test.pk")
    assert (await admin.put(path, json={**both, "limit": -1})).status_code == 422
    paper = await _past_paper(admin, "Plan settings paper")
    start = f"/past-papers/{paper}/start"
    for client in (free_student, other_student):
        await client.patch("/me", json={"preferred_category": "HAT-I"})
    try:
        assert (await admin.put(path, json=both)).json() == {"HAT": 0, "USAT": 0}
        listing = (await free_student.get("/past-papers")).json()
        assert paper in {item["id"] for item in listing["papers"]}
        assert listing["access"]["left"] == 0
        blocked = await free_student.post(start)
        assert blocked.status_code == 402
        assert blocked.json()["error"]["code"] == "premium_required"
        assert (await other_student.post(start)).status_code == 201
        await admin.put(path, json={"exam": "HAT", "limit": 2})
        assert (await admin.get("/admin/payments")).json()["paper_limits"] == {"HAT": 2, "USAT": 0}
        assert (await free_student.post(start)).status_code == 201
        assert (await free_student.get("/past-papers")).json()["access"]["left"] == 1
        await free_student.patch("/me", json={"preferred_category": "USAT-E"})
        assert (await free_student.get("/past-papers")).json()["access"]["free"] == 0
        await admin.put(path, json=both)
        await free_student.patch("/me", json={"preferred_category": "HAT-I"})
        assert (await free_student.post(start)).json()["resumed"]
    finally:
        await admin.put(path, json={**both, "limit": 1})


async def test_payment_accounts(admin, free_student, monkeypatch):
    url = "/admin/payments/accounts"
    original = (await admin.get("/admin/payments")).json()["accounts"]
    edited = [{**original[0], "account_name": "Test Holder", "account_number": "03001234567"}]
    payload = {"expected": original, "accounts": edited}
    assert (await free_student.put(url, json=payload)).status_code == 403
    assert (await admin.put(url, json=payload)).status_code == 403
    monkeypatch.setattr(get_settings(), "super_admin_emails", "admin@test.pk")
    assert (await admin.put(url, json={**payload, "accounts": edited * 2})).status_code == 400
    invalid = [{**edited[0], "account_number": "123"}]
    assert (await admin.put(url, json={**payload, "accounts": invalid})).status_code == 422
    try:
        assert (await admin.put(url, json=payload)).status_code == 200
        assert (await free_student.get("/premium")).json()["accounts"] == edited
        assert (await admin.put(url, json=payload)).status_code == 409
        assert (await admin.put(url, json={"expected": edited, "accounts": []})).status_code == 200
        assert (await free_student.get("/premium")).json()["accounts"] == []
    finally:
        current = (await admin.get("/admin/payments")).json()["accounts"]
        assert (
            await admin.put(url, json={"expected": current, "accounts": original})
        ).status_code == 200
