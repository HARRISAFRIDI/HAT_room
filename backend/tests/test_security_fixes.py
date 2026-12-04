"""Regression tests for the QA audit fixes (BUG-002, 003, 004, 006)."""

import uuid

import httpx
from starlette.requests import Request

from core.config import get_settings
from core.passwords import is_common_password
from core.rate_limit import client_ip


def _req(headers: dict, host: str = "127.0.0.1") -> Request:
    raw = [(k.lower().encode(), v.encode()) for k, v in headers.items()]
    return Request({"type": "http", "headers": raw, "client": (host, 1234)})


def test_common_passwords():
    for p in ["password", "12345678", "Password1", "aaaaaaaa", "abcdefgh", "12341234", "pakistan786"]:
        assert is_common_password(p), p
    for p in ["student-pass-123", "Gr8-Lahore-Mangoes", "QaStudent#2026"]:
        assert not is_common_password(p), p


def test_client_ip_ignores_forged_forwarded_for(monkeypatch):
    s = get_settings()
    monkeypatch.setattr(s, "trust_platform_ip_header", False)
    # Client forged the first entry; the proxy appended the real address last.
    assert client_ip(_req({"x-forwarded-for": "1.2.3.4, 203.0.113.9"})) == "203.0.113.9"
    assert client_ip(_req({})) == "127.0.0.1"
    # Off Vercel, a client-sent x-vercel-forwarded-for is not trusted either.
    assert client_ip(_req({"x-vercel-forwarded-for": "9.9.9.9", "x-forwarded-for": "198.51.100.7"})) == "198.51.100.7"
    monkeypatch.setattr(s, "trust_platform_ip_header", True)
    assert client_ip(_req({"x-vercel-forwarded-for": "9.9.9.9", "x-forwarded-for": "1.1.1.1"})) == "9.9.9.9"


async def test_register_rejects_common_password(app):
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://t/api/v1") as c:
        r = await c.post(
            "/auth/register",
            json={"full_name": "Weak Pw", "email": f"w-{uuid.uuid4().hex[:8]}@test.pk", "password": "password1"},
            headers={"x-forwarded-for": f"10.1.{uuid.uuid4().int % 250}.1"},
        )
        assert r.status_code == 422
        assert "too common" in r.text


async def test_logout_revokes_token(app):
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://t/api/v1") as c:
        r = await c.post(
            "/auth/register",
            json={"full_name": "Logout Test", "email": f"lo-{uuid.uuid4().hex[:8]}@test.pk", "password": "student-pass-123"},
            headers={"x-forwarded-for": f"10.2.{uuid.uuid4().int % 250}.1"},
        )
        assert r.status_code == 201
        token = c.cookies.get(get_settings().cookie_name)
        assert (await c.get("/me")).status_code == 200
        assert (await c.post("/auth/logout")).status_code == 200
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://t/api/v1") as replay:
        r = await replay.get("/me", headers={"cookie": f"{get_settings().cookie_name}={token}"})
        assert r.status_code == 401


async def test_question_image_url_must_be_https(admin):
    tax = (await admin.get("/admin/taxonomy")).json()
    base = {
        "exam_id": tax["exams"][0]["id"], "subject_id": tax["subjects"][0]["id"], "stem": "img test",
        "option_a": "a", "option_b": "b", "option_c": "c", "option_d": "d", "correct_option": "A",
    }
    for bad in ["javascript:alert(1)", "data:text/html,x", "http://example.com/a.png", "https://"]:
        assert (await admin.post("/admin/questions", json={**base, "image_url": bad})).status_code == 422, bad
    ok = await admin.post("/admin/questions", json={**base, "image_url": "https://cdn.example.com/a.png"})
    assert ok.status_code == 201
    empty = await admin.post("/admin/questions", json={**base, "image_url": ""})
    assert empty.status_code == 201 and empty.json()["image_url"] is None
