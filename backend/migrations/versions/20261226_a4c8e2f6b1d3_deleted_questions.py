"""a question can be deleted even after students practised it

The student's attempt keeps its row, answer and score; only the link to the question is cleared.

Revision ID: a4c8e2f6b1d3
Revises: e9b4d7a2c6f1
Create Date: 2026-12-26 10:00:00.000000
"""

from collections.abc import Sequence

from alembic import op

revision: str = "a4c8e2f6b1d3"
down_revision: str | None = "e9b4d7a2c6f1"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

FK = "fk_attempt_questions_question_id_questions"


def upgrade() -> None:
    op.alter_column("attempt_questions", "question_id", nullable=True)
    op.drop_constraint(op.f(FK), "attempt_questions", type_="foreignkey")
    op.create_foreign_key(op.f(FK), "attempt_questions", "questions", ["question_id"], ["id"], ondelete="SET NULL")


def downgrade() -> None:
    # NOT NULL is not restored: rows of deleted questions would make it fail.
    op.drop_constraint(op.f(FK), "attempt_questions", type_="foreignkey")
    op.create_foreign_key(op.f(FK), "attempt_questions", "questions", ["question_id"], ["id"], ondelete="RESTRICT")
