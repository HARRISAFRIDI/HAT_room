"""News and test dates the HATroom team posts for students."""

import uuid
from datetime import date, datetime

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Identity,
    Index,
    Integer,
    String,
    Text,
    Uuid,
)
from sqlalchemy.orm import Mapped, mapped_column

from db.base import Base, TimestampMixin

ANNOUNCEMENT_KINDS = ("news", "test_date")


class Announcement(Base, TimestampMixin):
    __tablename__ = "announcements"

    id: Mapped[int] = mapped_column(Integer, Identity(), primary_key=True)
    kind: Mapped[str] = mapped_column(String(12), default="news", server_default="news")
    title: Mapped[str] = mapped_column(String(160))
    body: Mapped[str | None] = mapped_column(Text)
    # None: shown to students of every test.
    exam_id: Mapped[int | None] = mapped_column(ForeignKey("exams.id", ondelete="CASCADE"))
    test_date: Mapped[date | None] = mapped_column(Date)
    register_by: Mapped[date | None] = mapped_column(Date)  # last day to register
    link_url: Mapped[str | None] = mapped_column(String(500))
    pinned: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")
    # Hidden posts stay in the admin list only. published_at is set when first shown.
    published: Mapped[bool] = mapped_column(Boolean, default=True, server_default="true")
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_by: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="SET NULL")
    )

    __table_args__ = (
        CheckConstraint("kind IN ('news','test_date')", name="kind_valid"),
        CheckConstraint("kind <> 'test_date' OR test_date IS NOT NULL", name="test_date_set"),
        Index("ix_announcements_list", "published", "pinned", "published_at"),
    )
