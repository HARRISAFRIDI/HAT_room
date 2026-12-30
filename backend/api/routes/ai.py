import asyncio
import json
from typing import Literal
from uuid import UUID

from anyio import CancelScope
from fastapi import APIRouter, Depends, Request, Response
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, ConfigDict, Field, SecretStr, model_validator
from sqlalchemy import text

from api.dependencies import DB, AdminUser, CurrentUser
from core.config import get_settings
from core.errors import AppError, bad_request, forbidden
from services.ai import keys, service, tutor


def private(response: Response):
    response.headers["Cache-Control"] = "private, no-store"


router = APIRouter(tags=["ai"], dependencies=[Depends(private)])


class Chat(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    mode: Literal["general", "question"]
    attempt_id: UUID | None = None
    position: int | None = Field(None, ge=1, le=500)
    question_id: int | None = Field(None, ge=1, lt=2**63)
    message: str | None = Field(None, min_length=1, max_length=1200)

    @model_validator(mode="after")
    def validate_scope(self):
        if bool(self.attempt_id) != bool(self.position) or (
            int(bool(self.attempt_id)) + int(bool(self.question_id)) != int(self.mode == "question")
        ):
            raise ValueError("Invalid question reference")
        return self


class Settings(BaseModel):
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
    return {mode: available and config[mode] for mode in ("general", "question")}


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
    configured = bool(config.pop("ciphertext"))
    config.pop("singleton")
    return dict(**config, configured=configured)


@router.put("/admin/ai")
async def update(data: Settings, admin: AdminUser, db: DB):
    if data.premium_limit <= data.free_limit:
        raise bad_request("Premium must have a higher daily allowance.")
    values = data.model_dump(exclude={"key"})
    values["ciphertext"] = None
    if data.key:
        if not get_settings().is_super_admin(admin.role, admin.email):
            raise forbidden("Only super admins can replace Gemini credentials.")
        key = data.key.get_secret_value().strip()
        if (
            not 20 <= len(key) <= 256
            or not key.isascii()
            or not all(c.isalnum() or c in "._-" for c in key)
        ):
            raise bad_request("Check the Gemini key format.")
        values["ciphertext"] = keys.encrypt(key)
        await db.commit()
        await tutor.generate(key, "Reply with OK.", {"message": "Test connection"})
    await db.execute(
        text("""UPDATE hatroom_ai.settings SET question=:question,general=:general,
        free_limit=:free_limit,premium_limit=:premium_limit,ciphertext=coalesce(:ciphertext,ciphertext)"""),
        values,
    )
    await db.commit()
    return await read(admin, db)
