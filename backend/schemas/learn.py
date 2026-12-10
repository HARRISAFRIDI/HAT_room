from typing import Literal

from pydantic import BaseModel, Field


class LessonPatch(BaseModel):
    title: str | None = Field(None, min_length=2, max_length=200)
    summary: str | None = Field(None, max_length=1000)
    exam: str | None = Field(None, pattern="^[A-Z][A-Z0-9-]{1,15}$")
    category: str | None = Field(None, max_length=24)
    subject_id: int | None = None
    status: Literal["draft", "published"] | None = None
    sort_order: int | None = Field(None, ge=0, le=32000)


class LessonDoneIn(BaseModel):
    done: bool = True


class LessonIdsIn(BaseModel):
    ids: list[int] = Field(min_length=1, max_length=200)


class PastPaperStartIn(BaseModel):
    paper_id: int
