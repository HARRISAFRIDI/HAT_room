"""announcements: news and test dates for students

Revision ID: e9b4d7a2c6f1
Revises: c5e8a1d4f7b2
Create Date: 2026-12-25 10:00:00.000000
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "e9b4d7a2c6f1"
down_revision: str | None = "c5e8a1d4f7b2"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "announcements",
        sa.Column("id", sa.Integer(), sa.Identity(always=False), nullable=False),
        sa.Column("kind", sa.String(length=12), server_default="news", nullable=False),
        sa.Column("title", sa.String(length=160), nullable=False),
        sa.Column("body", sa.Text(), nullable=True),
        sa.Column("exam_id", sa.SmallInteger(), nullable=True),
        sa.Column("test_date", sa.Date(), nullable=True),
        sa.Column("register_by", sa.Date(), nullable=True),
        sa.Column("link_url", sa.String(length=500), nullable=True),
        sa.Column("pinned", sa.Boolean(), server_default="false", nullable=False),
        sa.Column("published", sa.Boolean(), server_default="true", nullable=False),
        sa.Column("published_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_by", sa.Uuid(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.CheckConstraint("kind IN ('news','test_date')", name=op.f("ck_announcements_kind_valid")),
        sa.CheckConstraint(
            "kind <> 'test_date' OR test_date IS NOT NULL", name=op.f("ck_announcements_test_date_set")
        ),
        sa.ForeignKeyConstraint(
            ["exam_id"], ["exams.id"], name=op.f("fk_announcements_exam_id_exams"), ondelete="CASCADE"
        ),
        sa.ForeignKeyConstraint(
            ["created_by"], ["users.id"], name=op.f("fk_announcements_created_by_users"), ondelete="SET NULL"
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_announcements")),
    )
    op.create_index("ix_announcements_list", "announcements", ["published", "pinned", "published_at"])
    op.execute("ALTER TABLE announcements ENABLE ROW LEVEL SECURITY")


def downgrade() -> None:
    op.drop_table("announcements")
