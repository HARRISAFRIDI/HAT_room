"""Discussion forum: threads and replies for students, moderation for admins."""

import uuid
from typing import Literal

from fastapi import APIRouter, Query, Response
from pydantic import BaseModel, Field

from api.dependencies import DB, AdminUser, CurrentUser
from services import forum_service

router = APIRouter(prefix="/forum", tags=["forum"])
admin = APIRouter(prefix="/admin/forum", tags=["admin"])

NO_STORE = "private, no-store"
Section = Literal["general", "verbal", "analytical", "quantitative", "subjects", "admissions"]


class ThreadIn(BaseModel):
    section: Section
    title: str = Field(max_length=200)
    body: str = Field(max_length=6000)
    everyone: bool = False  # admins only: show to HAT and USAT students alike


class PostIn(BaseModel):
    body: str = Field(max_length=6000)


class FlagsIn(BaseModel):
    pinned: bool | None = None
    locked: bool | None = None


class BanIn(BaseModel):
    reason: str | None = Field(None, max_length=300)
    delete_posts: bool = False


@router.get("/threads")
async def threads(
    user: CurrentUser,
    db: DB,
    response: Response,
    section: Section | None = Query(None),
    q: str | None = Query(None, max_length=80),
    page: int = Query(1, ge=1, le=500),
    mine: bool = Query(False),
) -> dict:
    response.headers["Cache-Control"] = NO_STORE
    return await forum_service.list_threads(db, user, section, q, page, mine)


@router.post("/threads", status_code=201)
async def new_thread(body: ThreadIn, user: CurrentUser, db: DB) -> dict:
    return await forum_service.create_thread(db, user, body.section, body.title, body.body, body.everyone)


@router.get("/threads/{tid}")
async def thread(tid: int, user: CurrentUser, db: DB, response: Response) -> dict:
    response.headers["Cache-Control"] = NO_STORE
    return await forum_service.get_thread(db, user, tid)


@router.post("/threads/{tid}/posts", status_code=201)
async def new_post(tid: int, body: PostIn, user: CurrentUser, db: DB) -> dict:
    return await forum_service.reply(db, user, tid, body.body)


@router.delete("/threads/{tid}", status_code=204)
async def remove_thread(tid: int, user: CurrentUser, db: DB) -> Response:
    await forum_service.delete_thread(db, user, tid)
    return Response(status_code=204)


@router.delete("/posts/{pid}", status_code=204)
async def remove_post(pid: int, user: CurrentUser, db: DB) -> Response:
    await forum_service.delete_post(db, user, pid)
    return Response(status_code=204)


# ------------------------------------------------------------------ admin


@admin.patch("/threads/{tid}")
async def flags(tid: int, body: FlagsIn, admin_user: AdminUser, db: DB) -> dict:
    return await forum_service.set_flags(db, admin_user, tid, body.pinned, body.locked)


@admin.get("/bans")
async def bans(_: AdminUser, db: DB, response: Response) -> dict:
    response.headers["Cache-Control"] = NO_STORE
    return await forum_service.list_bans(db)


@admin.put("/bans/{user_id}")
async def ban(user_id: uuid.UUID, body: BanIn, admin_user: AdminUser, db: DB) -> dict:
    return await forum_service.ban(db, admin_user, user_id, body.reason, body.delete_posts)


@admin.delete("/bans/{user_id}", status_code=204)
async def unban(user_id: uuid.UUID, admin_user: AdminUser, db: DB) -> Response:
    await forum_service.unban(db, admin_user, user_id)
    return Response(status_code=204)
