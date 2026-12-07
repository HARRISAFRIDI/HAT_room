"""Sign in with Google: redirect, state checks, account creation and linking (Google mocked)."""

import time
import uuid
from urllib.parse import parse_qs, urlsplit

import httpx
import pytest

from core.config import get_settings
from services import google_auth

CLIENT_ID = "test-client.apps.googleusercontent.com"


@pytest.fixture
def google(monkeypatch):
    s = get_settings()
    monkeypatch.setattr(s, "google_client_id", CLIENT_ID)
    monkeypatch.setattr(s, "google_client_secret", "test-secret")
    monkeypatch.setattr(s, "site_url", "http://localhost:3000")
    claims = {}

    async def fake_exchange(code, verifier, redirect):
        assert code == "good-code" and verifier and redirect.endswith("/api/v1/auth/google/callback")
        return google_auth.verify_claims(dict(claims))

    monkeypatch.setattr(google_auth, "exchange_code", fake_exchange)
    return claims


def _client(app):
    return httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app),
        base_url="http://test/api/v1",
        headers={"x-forwarded-for": f"10.9.{uuid.uuid4().int % 250}.{uuid.uuid4().int % 250}"},
    )


async def _sign_in(c, claims_store, claims, next_path=None):
    claims_store.clear()
    claims_store.update(claims)
    start = await c.get("/auth/google/start", params={"next": next_path} if next_path else None)
    assert start.status_code == 302
    url = urlsplit(start.headers["location"])
    q = parse_qs(url.query)
    assert url.netloc == "accounts.google.com"
    assert q["client_id"] == [CLIENT_ID] and q["code_challenge_method"] == ["S256"]
    assert q["redirect_uri"] == ["http://localhost:3000/api/v1/auth/google/callback"]
    assert q["scope"] == ["openid email profile"]
    return await c.get("/auth/google/callback", params={"code": "good-code", "state": q["state"][0]})


def _claims(email, sub=None, **extra):
    return {
        "iss": "https://accounts.google.com", "aud": CLIENT_ID, "exp": int(time.time()) + 300,
        "sub": sub or uuid.uuid4().hex, "email": email, "email_verified": True, "name": "Ayesha Khan", **extra,
    }


async def test_new_google_user_is_created_and_sent_to_onboarding(app, google):
    email = f"g-{uuid.uuid4().hex[:8]}@gmail.com"
    async with _client(app) as c:
        r = await _sign_in(c, google, _claims(email))
        assert r.status_code == 302 and r.headers["location"] == "/onboarding"
        me = (await c.get("/me")).json()
        assert me["email"] == email and me["full_name"] == "Ayesha Khan"
        assert me["has_password"] is False and me["google_linked"] is True and me["role"] == "student"
        # Password login is refused with the usual message (no hint that the account uses Google).
        bad = await c.post("/auth/login", json={"email": email, "password": "anything-123"})
        assert bad.status_code == 401 and bad.json()["error"]["code"] == "invalid_credentials"
        # A Google-only student can set a first password without a current one.
        ok = await c.post("/me/password", json={"new_password": "Gr8-Lahore-Mangoes"})
        assert ok.status_code == 200
        assert (await c.get("/me")).json()["has_password"] is True


async def test_existing_email_is_linked_and_returns_to_next(app, google, student):
    me = (await student.get("/me")).json()
    await student.patch("/me", json={"preferred_category": "HAT-I"})
    sub = uuid.uuid4().hex
    async with _client(app) as c:
        r = await _sign_in(c, google, _claims(me["email"], sub=sub), next_path="/practice")
        assert r.status_code == 302 and r.headers["location"] == "/practice"
        assert (await c.get("/me")).json()["id"] == me["id"]
    # Second sign-in finds the same account by Google id even if the Gmail address changed.
    async with _client(app) as c:
        r = await _sign_in(c, google, _claims(f"renamed-{uuid.uuid4().hex[:6]}@gmail.com", sub=sub))
        assert (await c.get("/me")).json()["id"] == me["id"]


async def test_state_mismatch_and_cancel_are_refused(app, google):
    async with _client(app) as c:
        google.update(_claims("x@gmail.com"))
        await c.get("/auth/google/start")
        r = await c.get("/auth/google/callback", params={"code": "good-code", "state": "forged"})
        assert r.headers["location"] == "/login?error=google_failed"
        r = await c.get("/auth/google/callback", params={"error": "access_denied", "state": "x"})
        assert r.headers["location"] == "/login?error=google_cancelled"
    async with _client(app) as c:  # no flow cookie at all
        r = await c.get("/auth/google/callback", params={"code": "good-code", "state": "x"})
        assert r.headers["location"] == "/login?error=google_expired"


async def test_unverified_email_wrong_audience_and_plain_admin_are_refused(app, google):
    async with _client(app) as c:
        r = await _sign_in(c, google, _claims(f"u-{uuid.uuid4().hex[:6]}@gmail.com", email_verified=False))
        assert r.headers["location"] == "/login?error=google_unverified"
    async with _client(app) as c:
        r = await _sign_in(c, google, _claims(f"a-{uuid.uuid4().hex[:6]}@gmail.com", aud="someone-else"))
        assert r.headers["location"] == "/login?error=google_failed"
    # admin@test.pk is an admin but not in SUPER_ADMIN_EMAILS for the tests.
    async with _client(app) as c:
        r = await _sign_in(c, google, _claims("admin@test.pk"))
        assert r.headers["location"] == "/login?error=admin_use_password"


async def test_start_without_configuration_goes_back_to_login(app, monkeypatch):
    monkeypatch.setattr(get_settings(), "google_client_secret", None)
    async with _client(app) as c:
        r = await c.get("/auth/google/start")
        assert r.status_code == 302 and r.headers["location"] == "/login?error=google_unavailable"
