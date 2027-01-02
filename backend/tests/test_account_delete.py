"""A student deletes their account: every trace goes, others' data stays, and they can sign up again."""

import os

from sqlalchemy import text

from db.session import build_engine
from tests.conftest import _client

PASSWORD = "student-pass-123"


async def _sql(sql: str, **params):
    engine = build_engine(os.environ["DATABASE_URL"], pool_size=0)
    async with engine.begin() as conn:
        res = await conn.execute(text(sql), params)
        rows = res.all() if res.returns_rows else []
    await engine.dispose()
    return rows


async def test_delete_account(admin, student_on_track, free_student, question_bank):
    c = free_student
    await c.patch("/me", json={"preferred_category": "USAT-E"})
    student = await student_on_track("USAT-E")
    me = (await c.get("/me")).json()
    uid, email = me["id"], me["email"]

    # Some of everything: an attempt, a visit, and a reply on another student's thread.
    r = await c.post("/practice", json={"category": "USAT-E", "mode": "subject", "ref_id": await _physics(admin), "count": 5})
    assert r.status_code == 201, r.text
    assert (await c.post("/me/visits", json={"area": "dashboard"})).status_code < 300
    thread = {"section": "general", "title": "Which book is best for physics?", "body": "Please suggest one book."}
    theirs = (await student.post("/forum/threads", json=thread)).json()["id"]
    await student.post(f"/forum/threads/{theirs}/posts", json={"body": "Anyone have an idea?"})
    await c.post(f"/forum/threads/{theirs}/posts", json={"body": "The textbook is enough."})
    own = (await c.post("/forum/threads", json=thread)).json()["id"]

    # Wrong password, or no typed confirmation: nothing happens.
    assert (await c.post("/me/delete", json={"confirm": "DELETE", "password": "wrong"})).status_code == 400
    assert (await c.post("/me/delete", json={"confirm": "yes", "password": PASSWORD})).status_code == 422
    assert (await c.get("/me")).status_code == 200

    cookie = dict(c.cookies)
    r = await c.post("/me/delete", json={"confirm": "DELETE", "password": PASSWORD})
    assert r.status_code == 200, r.text
    assert not c.cookies.get("qadam_session")

    # A copied cookie no longer works, and no table still points at the account.
    c.cookies.update(cookie)
    assert (await c.get("/me")).status_code == 401
    columns = await _sql(
        "SELECT cl.oid::regclass::text, a.attname FROM pg_constraint k JOIN pg_class cl ON cl.oid = k.conrelid "
        "JOIN pg_attribute a ON a.attrelid = k.conrelid AND a.attnum = k.conkey[1] "
        "WHERE k.contype = 'f' AND k.confrelid = 'users'::regclass"
    )
    assert len(columns) > 10
    for table, column in columns:
        assert not await _sql(f'SELECT 1 FROM {table} WHERE "{column}" = :u', u=uid), (table, column)
    assert not await _sql("SELECT 1 FROM users WHERE email = :e", e=email)
    assert not await _sql("SELECT 1 FROM rate_limits WHERE key LIKE :e", e=f"%{email}%")
    assert not await _sql("SELECT 1 FROM attempts a LEFT JOIN users u ON u.id = a.user_id WHERE u.id IS NULL")

    # The other student's thread stays, with the right number of replies.
    left = (await student.get(f"/forum/threads/{theirs}")).json()
    assert left["thread"]["reply_count"] == 1 and len(left["posts"]) == 1
    assert (await student.get(f"/forum/threads/{own}")).status_code == 404

    # The same email signs up again as a completely new student.
    app = c._transport.app
    await _sql("DELETE FROM rate_limits WHERE key LIKE 'register:%'")
    again = await _client(app, email, PASSWORD, register=True)
    fresh = (await again.get("/me")).json()
    assert fresh["id"] != uid and fresh["preferred_category"] is None and fresh["daily_goal"] == 20
    assert (await again.get("/me/history")).json()["total"] == 0
    chosen = await again.patch("/me", json={"preferred_category": "HAT-I"})
    assert chosen.json()["preferred_category"] == "HAT-I"
    await again.aclose()


async def _physics(admin) -> int:
    subjects = (await admin.get("/admin/taxonomy")).json()["subjects"]
    return next(s["id"] for s in subjects if s["name"] == "Physics")


async def test_google_account_without_password(free_student):
    uid = (await free_student.get("/me")).json()["id"]
    await _sql("UPDATE users SET password_hash = NULL WHERE id = :u", u=uid)
    assert (await free_student.post("/me/delete", json={"confirm": "DELETE"})).status_code == 200


async def test_admin_cannot_delete_here(admin):
    r = await admin.post("/me/delete", json={"confirm": "DELETE", "password": "admin-pass-123"})
    assert r.status_code == 403
    assert (await admin.get("/me")).status_code == 200
