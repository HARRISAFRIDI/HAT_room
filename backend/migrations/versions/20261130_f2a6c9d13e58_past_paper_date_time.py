"""past papers: optional exam date and time

Revision ID: f2a6c9d13e58
Revises: e5d1a8f04b27
Create Date: 2026-11-30 10:00:00
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "f2a6c9d13e58"
down_revision: str | None = "e5d1a8f04b27"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("mock_tests", sa.Column("held_on", sa.Date(), nullable=True))
    op.add_column("mock_tests", sa.Column("held_time", sa.Time(), nullable=True))


def downgrade() -> None:
    op.drop_column("mock_tests", "held_time")
    op.drop_column("mock_tests", "held_on")
