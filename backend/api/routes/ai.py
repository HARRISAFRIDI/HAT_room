import asyncio
import json
from typing import Literal
from uuid import UUID, uuid4

from anyio import CancelScope
from fastapi import APIRouter, Depends, Query, Request, Response
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, ConfigDict, Field, SecretStr, model_validator
from sqlalchemy import text

from api.dependencies import DB, AdminUser, CurrentUser
from core.config import get_settings
from core.errors import AppError, bad_request, conflict, forbidden, not_found
from services.ai import keys, service, tutor


def private(response: Response):
    response.headers["Cache-Control"] = "private, no-store"


router = APIRouter(tags=["ai"], dependencies=[Depends(private)])


class Chat(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    session_id: UUID = Field(default_factory=uuid4)
    mode: Literal["general", "question"]
    action: Literal["readiness", "mistakes", "plan", "lesson"] | None = None
    lesson_id: int | None = Field(None, ge=1, lt=2**31)
    attempt_id: UUID | None = None
    position: int | None = Field(None, ge=1, le=500)
    question_id: int | None = Field(None, ge=1, lt=2**63)
    message: str | None = Field(None, min_length=1, max_length=1200)

    @model_validator(mode="after")
    def validate_scope(self):
        if self.action and self.mode != "general":
            raise ValueError("Study actions require general mode")
        if (self.action == "lesson") != (self.lesson_id is not None):
            raise ValueError("Invalid lesson reference")
        if bool(self.attempt_id) != bool(self.position) or (
            int(bool(self.attempt_id)) + int(bool(self.question_id)) != int(self.mode == "question")
        ):
            raise ValueError("Invalid question reference")
        return self


class Settings(BaseModel):
    theme: Literal["lagoon", "orchid", "sunset", "forest", "ocean", "rose"] | None = None
    question: bool
    general: bool
    free_limit: int = Field(ge=1, le=9999)
    premium_limit: int = Field(ge=2, le=10000)
    key: SecretStr | None = None


@router.get("/ai/status")
async def status(user: CurrentUser, db: DB):
    config = await service.settings(db)
    available = bool(
        config["ciphertext"] and get_settings().ai_master_key
    ) and not await service.locked(db, user.id)
    return {
        "general": available and config["general"],
        "question": available and config["question"],
        # Keep the launcher available while the theme migration is pending.
        "theme": config.get("theme", "lagoon"),
    }


@router.get("/ai/history")
async def previous_chats(
    user: CurrentUser,
    db: DB,
    session_id: UUID,
    before: int = Query(2**63 - 1, ge=1, lt=2**63),
):
    await service.check_access(db, user.id, "general")
    rows = (
        (
            await db.execute(
                text("""
        SELECT id, message, answer FROM hatroom_ai.turns
        WHERE student=:uid AND id < :before AND thread NOT LIKE :current
          AND (thread LIKE 'admin:%') = :staff
        ORDER BY id DESC LIMIT 11
    """),
                dict(
                    uid=user.id,
                    before=before,
                    current=f"%:{session_id}",
                    staff=user.role == "admin",
                ),
            )
        )
        .mappings()
        .all()
    )
    return {"items": [dict(r) for r in rows[:10]], "more": len(rows) > 10}


@router.post("/ai/chat")
async def chat(data: Chat, user: CurrentUser, db: DB, request: Request):
    if "text/event-stream" not in request.headers.get("accept", ""):
        return await service.chat(db, user, data)

    async def events():
        queue = asyncio.Queue()

        async def emit(delta):
            await queue.put({"delta": delta})

        async def produce():
            try:
                result = await service.chat(db, user, data, emit=emit)
                await queue.put({"done": result})
            except AppError as exc:
                await queue.put(
                    {"error": {"status": exc.status, "code": exc.code, "message": exc.message}}
                )
            finally:
                queue.put_nowait(None)

        task = asyncio.create_task(produce())
        try:
            yield ": connected\n\n"
            while (event := await queue.get()) is not None:
                yield "data: " + json.dumps(event, ensure_ascii=False) + "\n\n"
        finally:
            with CancelScope(shield=True):
                if not task.done():
                    task.cancel()
                await asyncio.gather(task, return_exceptions=True)

    return StreamingResponse(
        events(),
        media_type="text/event-stream",
        headers={"Cache-Control": "private, no-store, no-transform", "X-Accel-Buffering": "no"},
    )


@router.get("/admin/ai")
async def read(admin: AdminUser, db: DB):
    config = await service.settings(db)
    entries = keys.entries(config.pop("ciphertext"))
    configured = bool(entries)
    if get_settings().is_super_admin(admin.role, admin.email):
        config["keys"] = [
            {
                "id": keys.identifier(entry),
                "suffix": key[-4:] if (key := keys.try_decrypt(entry)) else None,
            }
            for entry in entries
        ]
    config.pop("singleton")
    return dict(**config, configured=configured)


def require_key_admin(admin):
    if not get_settings().is_super_admin(admin.role, admin.email):
        raise forbidden("Only super admins can manage Gemini credentials.")


async def locked_entries(db):
    stored = await db.scalar(text("SELECT ciphertext FROM hatroom_ai.settings FOR UPDATE"))
    return keys.entries(stored or get_settings().ai_bootstrap_ciphertext)


async def verified_key(db, secret):
    key = secret.get_secret_value().strip()
    if (
        not 20 <= len(key) <= 256
        or not key.isascii()
        or not all(c.isalnum() or c in "._-" for c in key)
    ):
        raise bad_request("Check the Gemini key format.")
    await db.commit()
    await tutor.generate(key, "Reply with OK.", {"message": "Test connection"})
    return key


class NewKey(BaseModel):
    key: SecretStr


@router.post("/admin/ai/keys")
async def add_key(data: NewKey, admin: AdminUser, db: DB):
    require_key_admin(admin)
    key = await verified_key(db, data.key)
    entries = await locked_entries(db)
    if any(keys.try_decrypt(entry) == key for entry in entries):
        raise conflict("This key is already configured.")
    entries.append(keys.encrypt(key))
    await db.execute(
        text("UPDATE hatroom_ai.settings SET ciphertext=:value"), {"value": ".".join(entries)}
    )
    await db.commit()
    return await read(admin, db)


@router.delete("/admin/ai/keys/{key_id}")
async def remove_key(key_id: str, admin: AdminUser, db: DB):
    require_key_admin(admin)
    entries = await locked_entries(db)
    remaining = [entry for entry in entries if keys.identifier(entry) != key_id]
    if len(entries) == len(remaining):
        raise not_found("Gemini key")
    if not remaining:
        raise conflict("Add a replacement before removing the last key.")
    await db.execute(
        text("UPDATE hatroom_ai.settings SET ciphertext=:value"), {"value": ".".join(remaining)}
    )
    await db.commit()
    return await read(admin, db)


@router.put("/admin/ai")
async def update(data: Settings, admin: AdminUser, db: DB):
    if data.premium_limit <= data.free_limit:
        raise bad_request("Premium must have a higher daily allowance.")
    values = data.model_dump(exclude={"key"})
    values["ciphertext"] = None
    if data.key:
        require_key_admin(admin)
        key = await verified_key(db, data.key)
        backups = (await locked_entries(db))[1:]
        if any(keys.try_decrypt(entry) == key for entry in backups):
            raise conflict("This key is already configured.")
        values["ciphertext"] = ".".join([keys.encrypt(key), *backups])
    await db.execute(
        text("""UPDATE hatroom_ai.settings SET question=:question,general=:general,
        theme=coalesce(:theme,theme),
        free_limit=:free_limit,premium_limit=:premium_limit,ciphertext=coalesce(:ciphertext,ciphertext)"""),
        values,
    )
    await db.commit()
    return await read(admin, db)


@router.get("/admin/ai/messages")
async def conversations(
    admin: AdminUser,
    db: DB,
    q: str = Query("", max_length=120),
    page: int = Query(1, ge=1, le=1000000),
):
    rows = (
        (
            await db.execute(
                text("""
        WITH threads AS (
            SELECT student, thread, max(id) AS latest, count(*) AS turns
            FROM hatroom_ai.turns WHERE split_part(thread, ':', 1) != 'admin' GROUP BY student, thread
        )
        SELECT u.full_name, u.email, t.id, t.thread LIKE 'general%' AS general,
               left(t.message, 140) AS preview, c.turns
        FROM threads c JOIN public.users u ON u.id=c.student
        JOIN hatroom_ai.turns t ON (t.student,t.thread,t.id)=(c.student,c.thread,c.latest)
        WHERE strpos(lower(u.full_name || ' ' || u.email), lower(:q)) > 0
        ORDER BY t.id DESC LIMIT 21 OFFSET :offset
    """),
                {"q": q.strip(), "offset": (page - 1) * 20},
            )
        )
        .mappings()
        .all()
    )
    return {"items": [dict(r) for r in rows[:20]], "more": len(rows) > 20}


@router.get("/admin/ai/messages/{turn_id}")
async def conversation(
    turn_id: int, admin: AdminUser, db: DB, before: int = Query(2**63 - 1, ge=1, lt=2**63)
):
    if not 0 < turn_id < 2**63:
        raise not_found("Conversation")
    info = (
        (
            await db.execute(
                text("""
        SELECT u.full_name, u.email, t.student, t.thread, e.answer AS explanation
        FROM hatroom_ai.turns t JOIN public.users u ON u.id=t.student
        LEFT JOIN hatroom_ai.explanations e ON e.hash=split_part(t.thread, ':', 1)
        WHERE t.id=:id AND split_part(t.thread, ':', 1) != 'admin'
    """),
                {"id": turn_id},
            )
        )
        .mappings()
        .first()
    )
    if not info:
        raise not_found("Conversation")
    rows = (
        (
            await db.execute(
                text("""
        SELECT id, message, answer FROM hatroom_ai.turns
        WHERE student=:student AND thread=:thread AND id<:before
        ORDER BY id DESC LIMIT 31
    """),
                {"student": info.student, "thread": info.thread, "before": before},
            )
        )
        .mappings()
        .all()
    )
    return {
        "full_name": info.full_name,
        "email": info.email,
        "explanation": info.explanation,
        "items": [dict(r) for r in reversed(rows[:30])],
        "more": len(rows) > 30,
    }
