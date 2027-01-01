"""Premium access: what the free plan includes, payment requests, and super-admin review.

Free plan (limits in settings): per category, `free_past_papers` past-paper attempts and
`free_practice_sessions` subject/section practice sessions; in Learn, the first
`free_lessons_per_subject` lessons of each subject. Premium opens everything for
`premium_days` days. Admins always have full access.

A student pays, uploads the receipt screenshot, and a super admin approves
it; approving adds the days to whatever premium time the student still has.

A super admin can switch Premium off for the whole site: then every student gets full
access for free and new payment requests are paused. Students who already paid keep
their premium_until untouched, so their days are still there when it is switched on.
"""

import time
import uuid
from datetime import UTC, date, datetime, timedelta

from sqlalchemy import func, select, text, update
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from core.config import get_settings
from core.errors import AppError, bad_request, conflict, forbidden, not_found
from models import AppSetting, Attempt, PaymentRequest, User
from services.audit import audit
from services.taxonomy import get_taxonomy

PRACTICE_MODES = ("subject", "section")

_IMAGE_TYPES = {
    b"\xff\xd8\xff": "image/jpeg",
    b"\x89PNG\r\n\x1a\n": "image/png",
}


def utcnow() -> datetime:
    return datetime.now(UTC)


def is_premium(user: User) -> bool:
    if user.role == "admin":
        return True
    return user.premium_until is not None and user.premium_until > utcnow()


# ------------------------------------------------------------------ site switch

_FLAG = "premium_enabled"
_FLAG_TTL = 15  # seconds each server instance trusts its copy of the switch
_flag_cache: tuple[float, bool] | None = None


async def enabled(db: AsyncSession) -> bool:
    """Is Premium switched on for the site? On unless a super admin turned it off."""
    global _flag_cache
    now = time.monotonic()
    if _flag_cache is not None and now - _flag_cache[0] < _FLAG_TTL:
        return _flag_cache[1]
    # Until the app_settings table exists (migration b7d2e4f1c9a6), Premium stays on.
    if await db.scalar(text("SELECT to_regclass('public.app_settings') IS NOT NULL")):
        row = await db.scalar(select(AppSetting.value).where(AppSetting.key == _FLAG))
    else:
        row = None
    value = bool(row.get("on", True)) if isinstance(row, dict) else True
    _flag_cache = (now, value)
    return value


def forget_switch() -> None:
    global _flag_cache
    _flag_cache = None


async def has_access(db: AsyncSession, user: User) -> bool:
    """Full access: Premium is switched off for everyone, or this student has Premium."""
    return is_premium(user) or not await enabled(db)


async def info(db: AsyncSession, user: User) -> dict:
    """The premium fields of /me."""
    return {
        "is_premium": is_premium(user),
        "premium_until": user.premium_until,
        "premium_enabled": await enabled(db),
    }


_PRICE = "premium_price_rs"


async def price(db: AsyncSession) -> int:
    value = await db.scalar(select(AppSetting.value).where(AppSetting.key == _PRICE))
    return value["rs"] if value else get_settings().premium_price_rs


async def premium_required(db: AsyncSession, feature: str, message: str) -> AppError:
    s = get_settings()
    return AppError(
        402,
        "premium_required",
        message,
        {"feature": feature, "price": await price(db), "days": s.premium_days},
    )


async def _used(db: AsyncSession, user_id: uuid.UUID, category_id: int, modes: tuple) -> int:
    return (
        await db.scalar(
            select(func.count())
            .select_from(Attempt)
            .where(
                Attempt.user_id == user_id,
                Attempt.category_id == category_id,
                Attempt.mode.in_(modes),
            )
        )
    ) or 0


async def ensure_practice(db: AsyncSession, user: User, category_id: int) -> None:
    if await has_access(db, user):
        return
    if (
        await _used(db, user.id, category_id, PRACTICE_MODES)
        >= get_settings().free_practice_sessions
    ):
        raise await premium_required(
            db,
            "practice",
            "You have used your free practice session for this test. "
            "Get Premium to practise every section and subject.",
        )


async def paper_limits(db: AsyncSession) -> dict[str, int]:
    keys = {exam: f"free_past_papers_{exam}" for exam in ("HAT", "USAT")}
    rows = await db.execute(
        select(AppSetting.key, AppSetting.value).where(AppSetting.key.in_(keys.values()))
    )
    saved = {key: value["limit"] for key, value in rows}
    return {exam: saved.get(key, get_settings().free_past_papers) for exam, key in keys.items()}


async def paper_limit(db: AsyncSession, category_id: int | None) -> int:
    taxonomy = await get_taxonomy(db)
    category = taxonomy.categories.get(category_id) if category_id else None
    if not category:
        return get_settings().free_past_papers
    exam = taxonomy.exams[category["exam_id"]]["code"]
    return (await paper_limits(db)).get(exam, get_settings().free_past_papers)


async def admin_set_paper_limit(db: AsyncSession, admin: User, exam: str, limit: int) -> dict:
    _require_super(admin)
    for code in ("HAT", "USAT") if exam == "both" else (exam,):
        values = {"value": {"limit": limit}, "updated_by": admin.id}
        await db.execute(
            pg_insert(AppSetting)
            .values(key=f"free_past_papers_{code}", **values)
            .on_conflict_do_update(
                index_elements=[AppSetting.key], set_={**values, "updated_at": func.now()}
            )
        )
    audit(db, admin, "premium.paper_limit", "app_setting", None, {"exam": exam, "limit": limit})
    await db.commit()
    return await paper_limits(db)


async def ensure_past_paper(db: AsyncSession, user: User, category_id: int) -> None:
    if await has_access(db, user):
        return
    limit = await paper_limit(db, category_id)
    if limit == 0:
        raise await premium_required(
            db, "past_paper", "Please purchase Premium to solve this past paper."
        )
    # Serialize concurrent starts so they cannot spend the same free attempt twice.
    await db.scalar(select(User.id).where(User.id == user.id).with_for_update())
    if await _used(db, user.id, category_id, ("past_paper",)) >= limit:
        raise await premium_required(
            db,
            "past_paper",
            "You have no free past paper attempts left for this test. "
            "Get Premium to solve all past papers.",
        )


async def usage(db: AsyncSession, user: User, category_id: int | None) -> dict:
    """What the free plan has left in the student's category (for banners)."""
    s = get_settings()
    premium = await has_access(db, user)
    limit = await paper_limit(db, category_id)
    out = {
        "premium": premium,
        "free_lessons_per_subject": s.free_lessons_per_subject,
        "past_papers": {"free": limit, "used": 0, "left": None},
        "practice": {"free": s.free_practice_sessions, "used": 0, "left": None},
    }
    if category_id is None:
        return out
    for key, modes, free in (
        ("past_papers", ("past_paper",), limit),
        ("practice", PRACTICE_MODES, s.free_practice_sessions),
    ):
        used = await _used(db, user.id, category_id, modes)
        out[key] = {"free": free, "used": used, "left": None if premium else max(0, free - used)}
    return out


def _request_out(r: PaymentRequest) -> dict:
    return {
        "id": r.id,
        "amount": r.amount,
        "transaction_ref": r.transaction_ref,
        "sender_number": r.sender_number,
        "note": r.note,
        "status": r.status,
        "days": r.days,
        "admin_note": r.admin_note,
        "created_at": r.created_at,
        "reviewed_at": r.reviewed_at,
    }


async def status(db: AsyncSession, user: User) -> dict:
    s = get_settings()
    latest = (
        await db.execute(
            select(PaymentRequest)
            .where(PaymentRequest.user_id == user.id)
            .order_by(PaymentRequest.created_at.desc())
            .limit(1)
        )
    ).scalar_one_or_none()
    return {
        **await info(db, user),
        "price": await price(db),
        "days": s.premium_days,
        "accounts": await payment_accounts(db),
        "usage": await usage(db, user, user.preferred_category_id),
        "request": _request_out(latest) if latest else None,
    }


def _image_type(data: bytes) -> str | None:
    for magic, kind in _IMAGE_TYPES.items():
        if data.startswith(magic):
            return kind
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    return None


def _clean(v: str | None, n: int) -> str | None:
    v = (v or "").strip()
    return v[:n] or None


async def submit(
    db: AsyncSession,
    user: User,
    receipt: bytes,
    transaction_ref: str | None,
    sender_number: str | None,
    note: str | None,
    expected_price: int | None = None,
) -> dict:
    s = get_settings()
    if not await enabled(db):
        raise conflict(
            "Premium is switched off right now: everything is free, so there is nothing to pay.",
            "premium_off",
        )
    if not receipt:
        raise bad_request("Attach a screenshot of your payment receipt.", "no_receipt")
    if len(receipt) > s.max_receipt_mb * 1024 * 1024:
        raise bad_request(f"The screenshot must be under {s.max_receipt_mb} MB.", "receipt_too_big")
    kind = _image_type(receipt)
    if kind is None:
        raise bad_request("Upload the receipt as a JPG, PNG or WebP image.", "receipt_type")
    amount = await price(db)
    if expected_price is not None and expected_price != amount:
        raise conflict(
            f"Premium now costs Rs {amount}. Refresh before paying. "
            "If you already paid, contact support with your receipt before sending more money.",
            "price_changed",
        )
    req = PaymentRequest(
        user_id=user.id,
        amount=amount,
        transaction_ref=_clean(transaction_ref, 64),
        sender_number=_clean(sender_number, 30),
        note=_clean(note, 300),
        receipt=receipt,
        receipt_type=kind,
        days=s.premium_days,
    )
    db.add(req)
    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        raise conflict(
            "Your earlier receipt is still being checked. You will get access once it is approved.",
            "payment_pending",
        ) from exc
    await db.refresh(req)
    return _request_out(req)


# ------------------------------------------------------------------ admin


def _require_super(admin: User) -> None:
    if not get_settings().is_super_admin(admin.role, admin.email):
        raise forbidden("Only a super admin can approve payments or change premium access.")


_ACCOUNTS = "premium_payment_accounts"


def default_accounts() -> list[dict]:
    settings = get_settings()
    return [
        {
            "method": method,
            "account_name": settings.payment_account_name,
            "account_number": settings.payment_account_number,
        }
        for method in ("NayaPay", "SadaPay")
    ]


async def payment_accounts(db: AsyncSession) -> list[dict]:
    row = await db.get(AppSetting, _ACCOUNTS)
    return row.value["accounts"] if row else default_accounts()


async def admin_set_accounts(
    db: AsyncSession, admin: User, expected: list[dict], accounts: list[dict]
) -> dict:
    _require_super(admin)
    identifiers = {(a["method"].casefold(), a["account_number"].upper()) for a in accounts}
    if len(identifiers) != len(accounts):
        raise bad_request("This payment account is already listed.")
    await db.execute(
        pg_insert(AppSetting)
        .values(key=_ACCOUNTS, value={"accounts": default_accounts()})
        .on_conflict_do_nothing(index_elements=[AppSetting.key])
    )
    row = await db.get(AppSetting, _ACCOUNTS, with_for_update=True)
    if row.value["accounts"] != expected:
        raise conflict("Payment accounts changed. Refresh the page before editing.")
    row.value = {"accounts": accounts}
    row.updated_by = admin.id
    audit(
        db,
        admin,
        "premium.accounts",
        "app_setting",
        None,
        {"previous_count": len(expected), "new_count": len(accounts)},
    )
    await db.commit()
    return {"accounts": accounts}


async def admin_list(db: AsyncSession, status_filter: str | None) -> dict:
    t = await get_taxonomy(db)
    where = "WHERE p.status = :st" if status_filter else ""
    rows = (
        (
            await db.execute(
                text(
                    f"""
                SELECT p.id, p.amount, p.transaction_ref, p.sender_number, p.note, p.status,
                       p.days, p.admin_note, p.created_at, p.reviewed_at, length(p.receipt) AS size,
                       u.id AS user_id, u.full_name, u.email, u.phone, u.premium_until,
                       u.preferred_category_id, r.full_name AS reviewer
                FROM payment_requests p
                JOIN users u ON u.id = p.user_id
                LEFT JOIN users r ON r.id = p.reviewed_by
                {where}
                ORDER BY (p.status = 'pending') DESC, p.created_at DESC
                LIMIT 200
                """
                ),
                {"st": status_filter} if status_filter else {},
            )
        )
        .mappings()
        .all()
    )
    counts = dict(
        (
            await db.execute(text("SELECT status, count(*) FROM payment_requests GROUP BY status"))
        ).all()
    )
    now = utcnow()
    items = []
    for r in rows:
        cat = t.categories.get(r["preferred_category_id"]) if r["preferred_category_id"] else None
        items.append(
            {
                **{k: r[k] for k in r if k != "preferred_category_id"},
                "category": cat["name"] if cat else None,
                "premium_active": bool(r["premium_until"] and r["premium_until"] > now),
            }
        )
    active = (
        (
            await db.execute(
                text(
                    """
                SELECT id AS user_id, full_name, email, premium_until FROM users
                WHERE premium_until > now() ORDER BY premium_until
                """
                )
            )
        )
        .mappings()
        .all()
    )
    return {
        "accounts": await payment_accounts(db),
        "enabled": await enabled(db),
        "paper_limits": await paper_limits(db),
        "price": await price(db),
        "items": items,
        "counts": {k: counts.get(k, 0) for k in ("pending", "approved", "rejected")},
        "premium_users": [dict(a) for a in active],
    }


async def approvals_on(db: AsyncSession, day: date) -> list[dict]:
    rows = await db.execute(
        text("""
            SELECT id, amount, reviewed_at AS approved_at
            FROM payment_requests
            WHERE status = 'approved'
              AND (reviewed_at AT TIME ZONE 'Asia/Karachi')::date = :day
            ORDER BY reviewed_at DESC, id DESC
        """),
        {"day": day},
    )
    return [dict(row) for row in rows.mappings()]


async def finance_summary(db: AsyncSession) -> dict:
    """Report recorded approvals in Pakistan time, without loading individual receipts."""
    today = (utcnow() + timedelta(hours=5)).date()
    start = today - timedelta(days=89)
    rows = await db.execute(
        text("""
            SELECT status,
                   CASE WHEN status = 'approved'
                        AND (reviewed_at AT TIME ZONE 'Asia/Karachi')::date >= :start
                        THEN (reviewed_at AT TIME ZONE 'Asia/Karachi')::date END AS day,
                   count(*) AS payments, sum(amount) AS amount
            FROM payment_requests
            WHERE status IN ('approved', 'pending')
            GROUP BY 1, 2
        """),
        {"start": start},
    )
    totals = {status: {"payments": 0, "amount": 0} for status in ("approved", "pending")}
    daily = {
        start + timedelta(days=i): {"payments": 0, "amount": 0} for i in range(90)
    }
    for status, day, payments, amount in rows:
        totals[status]["payments"] += payments
        totals[status]["amount"] += amount
        if day in daily:
            daily[day] = {"payments": payments, "amount": amount}
    return {
        **totals,
        "daily": [{"day": day.isoformat(), **values} for day, values in daily.items()],
    }


async def pending_count(db: AsyncSession) -> int:
    return (
        await db.scalar(
            select(func.count())
            .select_from(PaymentRequest)
            .where(PaymentRequest.status == "pending")
        )
    ) or 0


async def admin_receipt(db: AsyncSession, rid: int) -> tuple[bytes, str]:
    row = (
        await db.execute(
            select(PaymentRequest.receipt, PaymentRequest.receipt_type).where(
                PaymentRequest.id == rid
            )
        )
    ).first()
    if row is None:
        raise not_found("Payment")
    return row[0], row[1]


async def _extend(db: AsyncSession, user_id: uuid.UUID, days: int) -> datetime:
    user = await db.get(User, user_id, with_for_update=True)
    if user is None:
        raise not_found("Student")
    now = utcnow()
    start = user.premium_until if user.premium_until and user.premium_until > now else now
    user.premium_until = start + timedelta(days=days)
    return user.premium_until


async def admin_review(
    db: AsyncSession, admin: User, rid: int, approve: bool, days: int | None, note: str | None
) -> dict:
    _require_super(admin)
    req = await db.get(PaymentRequest, rid, with_for_update=True)
    if req is None:
        raise not_found("Payment")
    if req.status != "pending":
        raise conflict("This payment has already been reviewed.", "already_reviewed")
    req.status = "approved" if approve else "rejected"
    req.reviewed_by = admin.id
    req.reviewed_at = utcnow()
    req.admin_note = _clean(note, 300)
    until = None
    if approve:
        req.days = days or req.days
        until = await _extend(db, req.user_id, req.days)
    audit(
        db,
        admin,
        f"payment.{req.status}",
        "payment_request",
        req.id,
        {"user_id": str(req.user_id), "days": req.days if approve else None},
    )
    await db.commit()
    return {"id": req.id, "status": req.status, "premium_until": until}


async def admin_set_premium(
    db: AsyncSession, admin: User, user_id: uuid.UUID, days: int | None
) -> dict:
    """Give a student `days` more premium days, or end premium now (days = None)."""
    _require_super(admin)
    if days:
        until = await _extend(db, user_id, days)
    else:
        res = await db.execute(
            update(User).where(User.id == user_id).values(premium_until=None).returning(User.id)
        )
        if res.first() is None:
            raise not_found("Student")
        until = None
    audit(db, admin, "premium.grant" if days else "premium.revoke", "user", user_id, {"days": days})
    await db.commit()
    return {"user_id": user_id, "premium_until": until}


async def admin_change_price(db: AsyncSession, admin: User, expected: int, delta: int) -> dict:
    _require_super(admin)
    # Create the row on first use so concurrent changes can lock the same setting.
    await db.execute(
        pg_insert(AppSetting)
        .values(key=_PRICE, value={"rs": get_settings().premium_price_rs})
        .on_conflict_do_nothing(index_elements=[AppSetting.key])
    )
    setting = await db.get(AppSetting, _PRICE, with_for_update=True)
    current = setting.value["rs"]
    if current != expected:
        raise conflict("The price changed. Refresh this page and try again.", "price_changed")
    new_price = current + delta
    if delta not in (-100, 100) or not 100 <= new_price <= 2_147_483_647:
        raise bad_request("Choose a valid Rs 100 step. The minimum is Rs 100.", "invalid_price")
    setting.value = {"rs": new_price}
    setting.updated_by = admin.id
    audit(db, admin, "premium.price", "app_setting", None, {"old": current, "new": new_price})
    await db.commit()
    return {"price": new_price}


async def admin_set_enabled(db: AsyncSession, admin: User, on: bool) -> dict:
    """Switch Premium on or off for the whole site. Paid students keep their days."""
    _require_super(admin)
    stmt = (
        pg_insert(AppSetting)
        .values(key=_FLAG, value={"on": on}, updated_by=admin.id)
        .on_conflict_do_update(
            index_elements=[AppSetting.key],
            set_={"value": {"on": on}, "updated_by": admin.id, "updated_at": func.now()},
        )
    )
    await db.execute(stmt)
    audit(db, admin, "premium.switch_on" if on else "premium.switch_off", "app_setting", None, {})
    await db.commit()
    forget_switch()
    return {"enabled": on}
