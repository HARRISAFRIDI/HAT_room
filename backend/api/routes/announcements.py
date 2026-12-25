"""Announcements: students read them, admins manage them."""

from fastapi import APIRouter, Response

from api.dependencies import DB, AdminUser, CurrentUser
from schemas.announcement import AnnouncementIn
from services import announcement_service

router = APIRouter(prefix="/me/announcements", tags=["announcements"])
admin = APIRouter(prefix="/admin/announcements", tags=["admin"])

NO_STORE = "private, no-store"


@router.get("")
async def mine(user: CurrentUser, db: DB, response: Response) -> dict:
    response.headers["Cache-Control"] = NO_STORE
    return await announcement_service.for_student(db, user)


@admin.get("")
async def every(_: AdminUser, db: DB, response: Response) -> list[dict]:
    response.headers["Cache-Control"] = NO_STORE
    return await announcement_service.admin_list(db)


@admin.post("", status_code=201)
async def create(body: AnnouncementIn, admin_user: AdminUser, db: DB) -> dict:
    return await announcement_service.create(db, admin_user, body)


@admin.put("/{aid}")
async def update(aid: int, body: AnnouncementIn, admin_user: AdminUser, db: DB) -> dict:
    return await announcement_service.update(db, admin_user, aid, body)


@admin.delete("/{aid}", status_code=204)
async def remove(aid: int, admin_user: AdminUser, db: DB) -> Response:
    await announcement_service.remove(db, admin_user, aid)
    return Response(status_code=204)
