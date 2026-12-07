"""Sign in with Google (OAuth 2.0 authorization-code flow with PKCE, OpenID Connect).

Flow:
1. /auth/google/start: make a random `state` and PKCE verifier, keep them in a short-lived
   signed cookie, and send the browser to Google.
2. /auth/google/callback: check `state`, exchange the code (with the verifier) at Google's
   token endpoint, read the ID token, then find or create the student and start the
   normal HATroom session.

The ID token comes straight from Google's token endpoint over TLS, so its claims are
trusted after checking issuer, audience, expiry and that the email is verified
(OpenID Connect Core 3.1.3.7).
"""

import base64
import hashlib
import re
import secrets
import time
from datetime import UTC, datetime
from urllib.parse import urlencode

import httpx
import jwt
from fastapi import Request
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from core.config import get_settings
from core.errors import AppError
from models import User

AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
TOKEN_URL = "https://oauth2.googleapis.com/token"
ISSUERS = {"accounts.google.com", "https://accounts.google.com"}
FLOW_COOKIE = "hatroom_google_flow"
FLOW_COOKIE_PATH = "/api/v1/auth/google"
FLOW_TTL = 600  # seconds the student has to finish on Google's page
CALLBACK_PATH = "/api/v1/auth/google/callback"


class GoogleSignInError(Exception):
    """A failed sign-in; `code` is shown on the login page as ?error=<code>."""

    def __init__(self, code: str):
        super().__init__(code)
        self.code = code


def safe_next(raw: str | None) -> str | None:
    """Only same-site paths (same rule as the frontend's safeNext)."""
    if not raw or not raw.startswith("/") or raw.startswith("//"):
        return None
    if re.search(r"[\\\x00-\x1f\x7f]", raw):
        return None
    return raw[:300]


def site_base(request: Request) -> str:
    s = get_settings()
    if s.site_url:
        return s.site_url.strip().rstrip("/")
    host = request.headers.get("x-forwarded-host") or request.headers.get("host") or "localhost:3000"
    host = host.split(",")[0].strip()
    proto = (request.headers.get("x-forwarded-proto") or request.url.scheme).split(",")[0].strip()
    if host.startswith(("localhost", "127.0.0.1")):
        proto = "http"
    return f"{proto}://{host}"


def redirect_uri(request: Request) -> str:
    return site_base(request) + CALLBACK_PATH


def _pkce_pair() -> tuple[str, str]:
    verifier = secrets.token_urlsafe(64)[:96]
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()
    return verifier, challenge


def start(request: Request, next_path: str | None) -> tuple[str, str]:
    """Returns (Google URL to redirect to, signed flow cookie value)."""
    s = get_settings()
    if not s.google_enabled:
        raise AppError(503, "google_not_configured", "Google sign-in is not available yet.")
    state = secrets.token_urlsafe(32)
    verifier, challenge = _pkce_pair()
    flow = jwt.encode(
        {"st": state, "cv": verifier, "nx": safe_next(next_path), "exp": int(time.time()) + FLOW_TTL},
        s.secret_key,
        algorithm="HS256",
    )
    params = {
        "client_id": s.google_client_id,
        "redirect_uri": redirect_uri(request),
        "response_type": "code",
        "scope": "openid email profile",
        "state": state,
        "code_challenge": challenge,
        "code_challenge_method": "S256",
        "prompt": "select_account",
    }
    return f"{AUTH_URL}?{urlencode(params)}", flow


def read_flow(cookie: str | None, state: str | None) -> dict:
    if not cookie or not state:
        raise GoogleSignInError("google_expired")
    try:
        flow = jwt.decode(cookie, get_settings().secret_key, algorithms=["HS256"])
    except jwt.PyJWTError as exc:
        raise GoogleSignInError("google_expired") from exc
    if not secrets.compare_digest(str(flow.get("st", "")), state):
        raise GoogleSignInError("google_failed")
    return flow


async def exchange_code(code: str, verifier: str, redirect: str) -> dict:
    """Swap the authorization code for tokens and return the verified ID-token claims."""
    s = get_settings()
    async with httpx.AsyncClient(timeout=15) as client:
        r = await client.post(
            TOKEN_URL,
            data={
                "code": code,
                "client_id": s.google_client_id,
                "client_secret": s.google_client_secret,
                "redirect_uri": redirect,
                "grant_type": "authorization_code",
                "code_verifier": verifier,
            },
            headers={"Accept": "application/json"},
        )
    if r.status_code != 200:
        raise GoogleSignInError("google_failed")
    id_token = r.json().get("id_token")
    if not id_token:
        raise GoogleSignInError("google_failed")
    return verify_claims(jwt.decode(id_token, options={"verify_signature": False}))


def verify_claims(claims: dict) -> dict:
    s = get_settings()
    if claims.get("iss") not in ISSUERS or claims.get("aud") != s.google_client_id:
        raise GoogleSignInError("google_failed")
    if int(claims.get("exp", 0)) < time.time() - 60:
        raise GoogleSignInError("google_expired")
    if not claims.get("sub") or not claims.get("email"):
        raise GoogleSignInError("google_failed")
    if claims.get("email_verified") not in (True, "true"):
        raise GoogleSignInError("google_unverified")
    return claims


async def find_or_create_user(db: AsyncSession, claims: dict) -> tuple[User, bool]:
    """Returns (user, created). Links a Google account to an existing email automatically."""
    s = get_settings()
    sub = str(claims["sub"])
    email = str(claims["email"]).strip().lower()
    users = (
        await db.execute(select(User).where(or_(User.google_sub == sub, User.email == email)))
    ).scalars().all()
    user = next((u for u in users if u.google_sub == sub), None) or next((u for u in users if u.email == email), None)

    if user is not None:
        if not user.is_active:
            raise GoogleSignInError("account_disabled")
        # Admin accounts sign in with Google only if they are the super admin.
        if user.role == "admin" and not s.is_super_admin(user.role, user.email):
            raise GoogleSignInError("admin_use_password")
        if user.google_sub is None:
            user.google_sub = sub
        user.last_login_at = _now()
        await db.commit()
        return user, False

    name = " ".join(str(claims.get("name") or email.split("@")[0]).split())[:120]
    if len(name) < 2:
        name = "Student"
    user = User(email=email, full_name=name, password_hash=None, google_sub=sub, last_login_at=_now())
    db.add(user)
    await db.commit()
    return user, True


def _now() -> datetime:
    return datetime.now(UTC)
