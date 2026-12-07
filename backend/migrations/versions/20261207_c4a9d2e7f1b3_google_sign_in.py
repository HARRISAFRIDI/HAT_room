"""Google sign-in: optional password, Google account id

Revision ID: c4a9d2e7f1b3
Revises: b8e3f1a6c2d4
Create Date: 2026-12-07 10:00:00
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "c4a9d2e7f1b3"
down_revision: str | None = "b8e3f1a6c2d4"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    # Accounts created with Google have no password until the student sets one.
    op.alter_column("users", "password_hash", existing_type=sa.String(length=100), nullable=True)
    # Google's stable account id ("sub"), so a changed Gmail address still finds the account.
    op.add_column("users", sa.Column("google_sub", sa.String(length=64), nullable=True))
    op.create_unique_constraint("uq_users_google_sub", "users", ["google_sub"])


def downgrade() -> None:
    op.drop_constraint("uq_users_google_sub", "users", type_="unique")
    op.drop_column("users", "google_sub")
    # Google-only accounts cannot exist without a password: give them an unusable one.
    op.execute("UPDATE users SET password_hash = '!' WHERE password_hash IS NULL")
    op.alter_column("users", "password_hash", existing_type=sa.String(length=100), nullable=False)
