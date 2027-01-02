"""Store the shared HatBot theme with the assistant settings."""

import sqlalchemy as sa
from alembic import op

revision = "a81e759cd2b3"
down_revision = "ef92b136da08"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "settings",
        sa.Column("theme", sa.String(24), nullable=False, server_default="lagoon"),
        schema="hatroom_ai",
    )


def downgrade() -> None:
    op.drop_column("settings", "theme", schema="hatroom_ai")
