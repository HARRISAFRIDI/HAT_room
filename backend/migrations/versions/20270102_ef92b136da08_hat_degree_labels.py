"""Show all three degree levels in standard HAT labels."""

import sqlalchemy as sa
from alembic import op

revision = "ef92b136da08"
down_revision = "d43ab197eb62"
branch_labels = None
depends_on = None

TRACKS = {
    "HAT-I": "HAT-ENGINEERING",
    "HAT-II": "HAT-MANAGEMENT SCIENCES",
    "HAT-III": "HAT-ARTS AND HUMANITIES",
    "HAT-IV": "HAT-MEDICAL",
    "HAT-GENERAL": "HAT-GENERAL",
}


def _rename(before: str, after: str) -> None:
    for code, track in TRACKS.items():
        old, new = f"{track} ({before})", f"{track} ({after})"
        op.execute(
            sa.text("UPDATE categories SET name = :new WHERE code = :code AND name = :old")
            .bindparams(code=code, old=old, new=new)
        )
        # Titles can contain a saved copy of the category label. Preserve the
        # rest of each title and leave unusually long titles intact.
        for table, limit in (("mock_tests", 160), ("papers", 200), ("attempts", 200)):
            op.execute(
                sa.text(
                    f"UPDATE {table} SET title = replace(title, :old, :new) "
                    "WHERE title LIKE :pattern AND length(replace(title, :old, :new)) <= :limit"
                ).bindparams(old=old, new=new, pattern=f"%{old}%", limit=limit)
            )


def upgrade() -> None:
    _rename("MS", "MS, MPhil, PhD")


def downgrade() -> None:
    _rename("MS, MPhil, PhD", "MS")
