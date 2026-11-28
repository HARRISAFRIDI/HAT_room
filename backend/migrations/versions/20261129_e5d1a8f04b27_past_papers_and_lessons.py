"""past papers (mock_tests.kind/year, past_paper attempts) + Learn lessons

Revision ID: e5d1a8f04b27
Revises: c3c78bb04ac9
Create Date: 2026-11-29 10:00:00
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "e5d1a8f04b27"
down_revision: str | None = "c3c78bb04ac9"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

OLD_MODES = "mode IN ('topic','subject','section','full_mock','essay','quiz','mistakes')"
NEW_MODES = (
    "mode IN ('topic','subject','section','full_mock','essay','quiz','mistakes','past_paper')"
)


def upgrade() -> None:
    op.drop_constraint(op.f("ck_attempts_mode_valid"), "attempts", type_="check")
    op.create_check_constraint(op.f("ck_attempts_mode_valid"), "attempts", NEW_MODES)

    op.add_column(
        "mock_tests", sa.Column("kind", sa.String(length=12), server_default="mock", nullable=False)
    )
    op.add_column("mock_tests", sa.Column("year", sa.SmallInteger(), nullable=True))
    op.create_check_constraint(
        op.f("ck_mock_tests_kind_valid"), "mock_tests", "kind IN ('mock','past_paper')"
    )

    op.create_table(
        "lessons",
        sa.Column("id", sa.Integer(), sa.Identity(always=False), nullable=False),
        sa.Column("exam_id", sa.SmallInteger(), nullable=True),
        sa.Column("subject_id", sa.SmallInteger(), nullable=True),
        sa.Column("title", sa.String(length=200), nullable=False),
        sa.Column("summary", sa.Text(), nullable=True),
        sa.Column(
            "body",
            postgresql.JSONB(astext_type=sa.Text()),
            server_default=sa.text("'[]'::jsonb"),
            nullable=False,
        ),
        sa.Column("minutes", sa.SmallInteger(), server_default="3", nullable=False),
        sa.Column("status", sa.String(length=12), server_default="draft", nullable=False),
        sa.Column("sort_order", sa.SmallInteger(), server_default="0", nullable=False),
        sa.Column("source_name", sa.String(length=255), nullable=True),
        sa.Column("created_by", sa.Uuid(), nullable=True),
        sa.Column("published_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.CheckConstraint("status IN ('draft','published')", name=op.f("ck_lessons_status_valid")),
        sa.ForeignKeyConstraint(["created_by"], ["users.id"], name=op.f("fk_lessons_created_by_users"), ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["exam_id"], ["exams.id"], name=op.f("fk_lessons_exam_id_exams"), ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["subject_id"], ["subjects.id"], name=op.f("fk_lessons_subject_id_subjects"), ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_lessons")),
    )
    op.create_index("ix_lessons_status", "lessons", ["status", "exam_id", "subject_id"], unique=False)
    op.create_table(
        "lesson_progress",
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("lesson_id", sa.Integer(), nullable=False),
        sa.Column("completed_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["lesson_id"], ["lessons.id"], name=op.f("fk_lesson_progress_lesson_id_lessons"), ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], name=op.f("fk_lesson_progress_user_id_users"), ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("user_id", "lesson_id", name=op.f("pk_lesson_progress")),
    )
    op.create_index(op.f("ix_lesson_progress_lesson_id"), "lesson_progress", ["lesson_id"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_lesson_progress_lesson_id"), table_name="lesson_progress")
    op.drop_table("lesson_progress")
    op.drop_index("ix_lessons_status", table_name="lessons")
    op.drop_table("lessons")
    op.drop_constraint(op.f("ck_mock_tests_kind_valid"), "mock_tests", type_="check")
    op.drop_column("mock_tests", "year")
    op.drop_column("mock_tests", "kind")
    op.execute("DELETE FROM attempts WHERE mode = 'past_paper'")
    op.drop_constraint(op.f("ck_attempts_mode_valid"), "attempts", type_="check")
    op.create_check_constraint(op.f("ck_attempts_mode_valid"), "attempts", OLD_MODES)
