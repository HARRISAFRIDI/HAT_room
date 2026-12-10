"""Lessons belong to one category, so USAT-COM material does not show in USAT-M

Revision ID: e2c8a4f9b7d3
Revises: d7f3b9a2e6c1
Create Date: 2026-12-10 18:00:00
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "e2c8a4f9b7d3"
down_revision: str | None = "d7f3b9a2e6c1"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("lessons", sa.Column("category_id", sa.SmallInteger(), nullable=True))
    op.create_foreign_key(
        "fk_lessons_category_id_categories",
        "lessons",
        "categories",
        ["category_id"],
        ["id"],
        ondelete="CASCADE",
    )
    op.create_index("ix_lessons_category_id", "lessons", ["category_id"])


def downgrade() -> None:
    op.drop_index("ix_lessons_category_id", table_name="lessons")
    op.drop_constraint("fk_lessons_category_id_categories", "lessons", type_="foreignkey")
    op.drop_column("lessons", "category_id")
