"""Premium: users.premium_until and payment_requests (receipts a super admin reviews)

Revision ID: a3f6c9e2d8b1
Revises: e2c8a4f9b7d3
Create Date: 2026-12-11 02:40:00.491602
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "a3f6c9e2d8b1"
down_revision: str | None = "e2c8a4f9b7d3"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "payment_requests",
        sa.Column("id", sa.Integer(), sa.Identity(always=False), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("amount", sa.Integer(), nullable=False),
        sa.Column("transaction_ref", sa.String(length=64), nullable=True),
        sa.Column("sender_number", sa.String(length=30), nullable=True),
        sa.Column("note", sa.String(length=300), nullable=True),
        sa.Column("receipt", sa.LargeBinary(), nullable=False),
        sa.Column("receipt_type", sa.String(length=40), nullable=False),
        sa.Column("status", sa.String(length=12), server_default="pending", nullable=False),
        sa.Column("days", sa.SmallInteger(), server_default="30", nullable=False),
        sa.Column("admin_note", sa.String(length=300), nullable=True),
        sa.Column("reviewed_by", sa.Uuid(), nullable=True),
        sa.Column("reviewed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "status IN ('pending','approved','rejected')",
            name=op.f("ck_payment_requests_status_valid"),
        ),
        sa.CheckConstraint("amount > 0", name=op.f("ck_payment_requests_amount_positive")),
        sa.ForeignKeyConstraint(
            ["reviewed_by"],
            ["users.id"],
            name=op.f("fk_payment_requests_reviewed_by_users"),
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
            name=op.f("fk_payment_requests_user_id_users"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_payment_requests")),
    )
    op.create_index(
        "ix_payment_requests_status_created",
        "payment_requests",
        ["status", "created_at"],
        unique=False,
    )
    op.create_index("ix_payment_requests_user", "payment_requests", ["user_id"], unique=False)
    op.create_index(
        "uq_payment_requests_one_pending",
        "payment_requests",
        ["user_id"],
        unique=True,
        postgresql_where=sa.text("status = 'pending'"),
    )
    op.add_column("users", sa.Column("premium_until", sa.DateTime(timezone=True), nullable=True))
    # Receipts and phone numbers: keep them away from Supabase's public REST API. The
    # backend connects as the table owner, which RLS does not restrict.
    op.execute("ALTER TABLE payment_requests ENABLE ROW LEVEL SECURITY")


def downgrade() -> None:
    op.drop_column("users", "premium_until")
    op.drop_index(
        "uq_payment_requests_one_pending",
        table_name="payment_requests",
        postgresql_where=sa.text("status = 'pending'"),
    )
    op.drop_index("ix_payment_requests_user", table_name="payment_requests")
    op.drop_index("ix_payment_requests_status_created", table_name="payment_requests")
    op.drop_table("payment_requests")
