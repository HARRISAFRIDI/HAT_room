"""HAT categories: descriptive names (codes unchanged)

Revision ID: b8e3f1a6c2d4
Revises: f2a6c9d13e58
Create Date: 2026-12-05 10:00:00
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "b8e3f1a6c2d4"
down_revision: str | None = "f2a6c9d13e58"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

# code -> (new name, old name). Codes stay the same: they are used in URLs and saved tracks.
NAMES = {
    "HAT-I": ("HAT-ENGINEERING (MS)", "HAT-I"),
    "HAT-II": ("HAT-MANAGEMENT SCIENCES (MS)", "HAT-II"),
    "HAT-III": ("HAT-ARTS AND HUMANITIES (MS)", "HAT-III"),
    "HAT-IV": ("HAT-MEDICAL (MS)", "HAT-IV"),
    "HAT-GENERAL": ("HAT-GENERAL (MS)", "HAT-General"),
}


def _rename(pick: int) -> None:
    stmt = sa.text("UPDATE categories SET name = :name WHERE code = :code")
    for code, names in NAMES.items():
        op.execute(stmt.bindparams(name=names[pick], code=code))


def upgrade() -> None:
    _rename(0)


def downgrade() -> None:
    _rename(1)
