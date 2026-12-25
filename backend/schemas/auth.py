import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, EmailStr, Field, computed_field, field_validator

from core.config import get_settings
from core.passwords import check_password
from schemas.common import ORM


class RegisterIn(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)
    phone: str | None = Field(default=None, max_length=30)
    city: str | None = Field(default=None, max_length=80)
    target_exam: str | None = Field(default=None, pattern="^[A-Z][A-Z0-9-]{1,15}$")

    @field_validator("full_name")
    @classmethod
    def _name(cls, v: str) -> str:
        return " ".join(v.split())

    @field_validator("password")
    @classmethod
    def _password(cls, v: str) -> str:
        return check_password(v)


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=72)


class ChangePasswordIn(BaseModel):
    # Optional only for Google accounts that have no password yet (checked in the service).
    current_password: str | None = Field(default=None, max_length=72)
    new_password: str = Field(min_length=8, max_length=72)

    @field_validator("new_password")
    @classmethod
    def _password(cls, v: str) -> str:
        return check_password(v)


class DeleteAccountIn(BaseModel):
    confirm: Literal["DELETE"]
    password: str | None = Field(default=None, max_length=200)


class ProfileUpdateIn(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=120)
    phone: str | None = Field(default=None, max_length=30)
    city: str | None = Field(default=None, max_length=80)
    preferred_category: str | None = Field(default=None, max_length=24)
    daily_goal: int | None = Field(default=None, ge=5, le=200)


class MeOut(ORM):
    id: uuid.UUID
    email: str
    full_name: str
    phone: str | None
    city: str | None
    role: str
    preferred_category: str | None = None
    preferred_category_name: str | None = None
    target_exam: str | None = None
    daily_goal: int = 20
    has_password: bool = True
    google_linked: bool = False
    created_at: datetime
    is_premium: bool = False
    premium_until: datetime | None = None
    premium_enabled: bool = True

    @computed_field
    @property
    def is_super_admin(self) -> bool:
        return get_settings().is_super_admin(self.role, self.email)


class AuthOut(BaseModel):
    user: MeOut
