from fastapi import APIRouter, Request, Response
from fastapi.responses import RedirectResponse

from api.dependencies import DB, CurrentUser, extract_token
from core.config import get_settings
from core.errors import AppError
from core.rate_limit import client_ip, enforce
from schemas.auth import (
    AuthOut,
    ChangePasswordIn,
    DeleteAccountIn,
    LoginIn,
    MeOut,
    ProfileUpdateIn,
    RegisterIn,
)
from schemas.common import OkResponse
from services import account_service, auth_service, google_auth

router = APIRouter(tags=["auth"])


@router.post("/auth/register", response_model=AuthOut, status_code=201)
async def register(data: RegisterIn, request: Request, response: Response, db: DB):
    await enforce(db, f"register:{client_ip(request)}", limit=10, window_sec=3600)
    user = await auth_service.register(db, data)
    auth_service.set_session_cookie(response, user)
    return {"user": await auth_service.me_payload(db, user)}


@router.post("/auth/login", response_model=AuthOut)
async def login(data: LoginIn, request: Request, response: Response, db: DB):
    await enforce(db, f"login:ip:{client_ip(request)}", limit=40, window_sec=900)
    await enforce(db, f"login:email:{data.email.lower()}", limit=10, window_sec=900)
    user = await auth_service.authenticate(db, data)
    auth_service.set_session_cookie(response, user)
    return {"user": await auth_service.me_payload(db, user)}


@router.get("/auth/google/start", include_in_schema=False)
async def google_start(request: Request, next: str | None = None):
    """Sends the browser to Google's account chooser."""
    try:
        url, flow = google_auth.start(request, next)
    except AppError:
        return RedirectResponse("/login?error=google_unavailable", status_code=302)
    res = RedirectResponse(url, status_code=302)
    res.set_cookie(
        google_auth.FLOW_COOKIE,
        flow,
        max_age=google_auth.FLOW_TTL,
        httponly=True,
        secure=get_settings().secure_cookies,
        samesite="lax",
        path=google_auth.FLOW_COOKIE_PATH,
    )
    return res


@router.get("/auth/google/callback", include_in_schema=False)
async def google_callback(
    request: Request,
    db: DB,
    code: str | None = None,
    state: str | None = None,
    error: str | None = None,
):
    """Google sends the student back here; sign them in and continue in the app."""

    def fail(reason: str) -> RedirectResponse:
        res = RedirectResponse(f"/login?error={reason}", status_code=302)
        res.delete_cookie(google_auth.FLOW_COOKIE, path=google_auth.FLOW_COOKIE_PATH)
        return res

    if error:  # the student pressed Cancel on Google's page
        return fail("google_cancelled")
    try:
        await enforce(db, f"login:ip:{client_ip(request)}", limit=40, window_sec=900)
        flow = google_auth.read_flow(request.cookies.get(google_auth.FLOW_COOKIE), state)
        if not code:
            raise google_auth.GoogleSignInError("google_failed")
        claims = await google_auth.exchange_code(code, flow["cv"], google_auth.redirect_uri(request))
        user, created = await google_auth.find_or_create_user(db, claims)
    except google_auth.GoogleSignInError as exc:
        return fail(exc.code)
    except AppError as exc:
        return fail("rate_limited" if exc.status == 429 else "google_failed")

    if user.role == "admin":
        dest = "/admin"
    elif created or user.preferred_category_id is None:
        dest = "/onboarding"
    else:
        dest = flow.get("nx") or "/dashboard"
    res = RedirectResponse(dest, status_code=302)
    res.delete_cookie(google_auth.FLOW_COOKIE, path=google_auth.FLOW_COOKIE_PATH)
    auth_service.set_session_cookie(res, user)
    return res


@router.post("/auth/logout", response_model=OkResponse)
async def logout(request: Request, response: Response, db: DB):
    # Invalidate the token itself, not just the cookie, so a copied cookie stops working.
    await auth_service.revoke_token(db, extract_token(request))
    auth_service.clear_session_cookie(response)
    return OkResponse()


@router.get("/me", response_model=MeOut)
async def me(user: CurrentUser, db: DB, response: Response):
    response.headers["Cache-Control"] = "private, no-store"
    return await auth_service.me_payload(db, user)


@router.patch("/me", response_model=MeOut)
async def update_me(data: ProfileUpdateIn, user: CurrentUser, db: DB):
    user = await auth_service.update_profile(db, user, data)
    return await auth_service.me_payload(db, user)


@router.post("/me/delete", response_model=OkResponse)
async def delete_me(data: DeleteAccountIn, user: CurrentUser, db: DB, response: Response):
    """Deletes the student's account and all their data. Cannot be undone."""
    await enforce(db, f"account-delete:{user.id}", limit=10, window_sec=900)
    await account_service.delete_account(db, user, data.password)
    auth_service.clear_session_cookie(response)
    return OkResponse()


@router.post("/me/password", response_model=OkResponse)
async def change_password(data: ChangePasswordIn, user: CurrentUser, db: DB, response: Response):
    user = await auth_service.change_password(db, user, data)
    auth_service.set_session_cookie(response, user)  # keep this device signed in
    return OkResponse()
