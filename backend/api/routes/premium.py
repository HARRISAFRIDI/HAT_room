"""Premium: the student's plan and payment request, and the super-admin review."""

import uuid
from datetime import date
from typing import Literal

from fastapi import APIRouter, File, Form, Query, Response, UploadFile
from pydantic import BaseModel, ConfigDict, Field

from api.dependencies import DB, AdminUser, CurrentUser
from core.config import get_settings
from core.errors import bad_request
from services import premium_service

router = APIRouter(tags=["premium"])
admin = APIRouter(prefix="/admin", tags=["admin"])

NO_STORE = "private, no-store"


@router.get("/premium")
async def premium_status(user: CurrentUser, db: DB, response: Response) -> dict:
    response.headers["Cache-Control"] = NO_STORE
    return await premium_service.status(db, user)


@router.post("/premium/requests", status_code=201)
async def submit_payment(
    user: CurrentUser,
    db: DB,
    receipt: UploadFile = File(...),
    expected_price: int | None = Form(None, ge=1),
    transaction_ref: str | None = Form(None, max_length=64),
    sender_number: str | None = Form(None, max_length=30),
    note: str | None = Form(None, max_length=300),
) -> dict:
    limit = get_settings().max_receipt_mb * 1024 * 1024
    data = await receipt.read(limit + 1)
    if len(data) > limit:
        raise bad_request("The screenshot is too large.", "receipt_too_big")
    return await premium_service.submit(
        db, user, data, transaction_ref, sender_number, note, expected_price
    )


# ------------------------------------------------------------------ admin


@admin.get("/finance")
async def finance(_: AdminUser, db: DB, response: Response) -> dict:
    response.headers["Cache-Control"] = NO_STORE
    return await premium_service.finance_summary(db)


@admin.get("/finance/approvals")
async def approvals(day: date, _: AdminUser, db: DB, response: Response) -> list[dict]:
    response.headers["Cache-Control"] = NO_STORE
    return await premium_service.approvals_on(db, day)


@admin.get("/payments")
async def payments(
    _: AdminUser,
    db: DB,
    response: Response,
    status: Literal["pending", "approved", "rejected"] | None = Query(None),
) -> dict:
    response.headers["Cache-Control"] = NO_STORE
    return await premium_service.admin_list(db, status)


@admin.get("/payments/pending-count")
async def payments_pending(_: AdminUser, db: DB) -> dict:
    return {"pending": await premium_service.pending_count(db)}


class PaymentAccount(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    method: str = Field(min_length=1, max_length=60, pattern=r"^[^\p{C}]+$")
    account_name: str = Field(min_length=1, max_length=120, pattern=r"^[^\p{C}]+$")
    account_number: str = Field(pattern=r"^(?:[0-9]{6,34}|[A-Za-z]{2}[0-9]{2}[A-Za-z0-9]{11,30})$")


class AccountChange(BaseModel):
    expected: list[PaymentAccount] = Field(max_length=30)
    accounts: list[PaymentAccount] = Field(max_length=30)


@admin.put("/payments/accounts")
async def change_accounts(data: AccountChange, user: AdminUser, db: DB) -> dict:
    values = data.model_dump()
    return await premium_service.admin_set_accounts(
        db, user, values["expected"], values["accounts"]
    )


class PriceChange(BaseModel):
    expected_price: int = Field(ge=1, strict=True)
    delta: Literal[-100, 100]


class PaperLimit(BaseModel):
    exam: Literal["HAT", "USAT", "both"]
    limit: int = Field(ge=0, le=2147483647, strict=True)


@admin.put("/payments/past-papers")
async def change_paper_limit(data: PaperLimit, user: AdminUser, db: DB) -> dict:
    return await premium_service.admin_set_paper_limit(db, user, data.exam, data.limit)


@admin.patch("/payments/price")
async def change_price(data: PriceChange, user: AdminUser, db: DB) -> dict:
    return await premium_service.admin_change_price(db, user, data.expected_price, data.delta)


class SwitchIn(BaseModel):
    enabled: bool


@admin.put("/payments/switch")
async def premium_switch(data: SwitchIn, user: AdminUser, db: DB) -> dict:
    """Turn Premium on or off for every student (super admin). Paid days are kept."""
    return await premium_service.admin_set_enabled(db, user, data.enabled)


@admin.get("/payments/{rid}/receipt")
async def payment_receipt(rid: int, _: AdminUser, db: DB) -> Response:
    data, kind = await premium_service.admin_receipt(db, rid)
    return Response(
        data,
        media_type=kind,
        headers={"Cache-Control": NO_STORE, "X-Content-Type-Options": "nosniff"},
    )


class ReviewIn(BaseModel):
    approve: bool
    days: int | None = Field(None, ge=1, le=366)
    note: str | None = Field(None, max_length=300)


@admin.post("/payments/{rid}/review")
async def review_payment(rid: int, data: ReviewIn, user: AdminUser, db: DB) -> dict:
    return await premium_service.admin_review(db, user, rid, data.approve, data.days, data.note)


class PremiumIn(BaseModel):
    days: int | None = Field(None, ge=1, le=366)  # None = end premium now


@admin.post("/students/{user_id}/premium")
async def set_premium(user_id: uuid.UUID, data: PremiumIn, user: AdminUser, db: DB) -> dict:
    return await premium_service.admin_set_premium(db, user, user_id, data.days)
