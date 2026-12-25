from datetime import date
from typing import Literal
from urllib.parse import urlsplit

from pydantic import BaseModel, Field, field_validator, model_validator


class AnnouncementIn(BaseModel):
    kind: Literal["news", "test_date"] = "news"
    title: str = Field(min_length=3, max_length=160)
    body: str | None = Field(default=None, max_length=5000)
    exam: str | None = Field(default=None, max_length=16)  # None: every test
    test_date: date | None = None
    register_by: date | None = None
    link_url: str | None = Field(default=None, max_length=500)
    pinned: bool = False
    published: bool = True

    @field_validator("title", mode="before")
    @classmethod
    def _title(cls, v):
        return " ".join(v.split()) if isinstance(v, str) else v

    @field_validator("body", "exam", "link_url", "test_date", "register_by", mode="before")
    @classmethod
    def _blank_is_none(cls, v):
        return (v.strip() or None) if isinstance(v, str) else v

    @field_validator("link_url")
    @classmethod
    def _link(cls, v: str | None) -> str | None:
        """Plain web links only (no javascript: or data:)."""
        if v is None:
            return None
        parts = urlsplit(v)
        if parts.scheme not in ("http", "https") or not parts.netloc or any(c.isspace() for c in v):
            raise ValueError("must be a link that starts with https://")
        return v

    @model_validator(mode="after")
    def _dates(self):
        if self.kind == "test_date":
            if self.test_date is None:
                raise ValueError("choose the test date")
            if self.register_by and self.register_by > self.test_date:
                raise ValueError("the last day to register must be before the test")
        return self
