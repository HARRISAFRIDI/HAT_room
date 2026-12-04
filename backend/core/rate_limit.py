"""Postgres-backed fixed-window rate limiter (shared across serverless instances)."""

from fastapi import Request
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from core.config import get_settings
from core.errors import AppError

_SQL = text(
    """
    INSERT INTO rate_limits (key, window_start, count) VALUES (:key, now(), 1)
    ON CONFLICT (key) DO UPDATE SET
      count = CASE WHEN rate_limits.window_start < now() - make_interval(secs => :window)
                   THEN 1 ELSE rate_limits.count + 1 END,
      window_start = CASE WHEN rate_limits.window_start < now() - make_interval(secs => :window)
                   THEN now() ELSE rate_limits.window_start END
    RETURNING count
    """
)


def client_ip(request: Request) -> str:
    """Best client IP for rate limiting that a client cannot choose freely.

    - On Vercel, x-vercel-forwarded-for is set by the platform and cannot be forged.
    - Otherwise use the right-most X-Forwarded-For entry: it is appended by the proxy
      closest to us (e.g. the Next.js rewrite). Earlier entries come from the client
      and could be anything, so they are never used.
    """
    if get_settings().platform_ip_header_trusted:
        platform = request.headers.get("x-vercel-forwarded-for")
        if platform:
            return platform.split(",")[0].strip()
    fwd = request.headers.get("x-forwarded-for")
    if fwd:
        last = fwd.split(",")[-1].strip()
        if last:
            return last
    return request.client.host if request.client else "unknown"


async def enforce(db: AsyncSession, key: str, limit: int, window_sec: int) -> None:
    count = (await db.execute(_SQL, {"key": key[:200], "window": window_sec})).scalar_one()
    await db.commit()
    if count > limit:
        raise AppError(429, "rate_limited", "Too many attempts. Please wait and try again.")
