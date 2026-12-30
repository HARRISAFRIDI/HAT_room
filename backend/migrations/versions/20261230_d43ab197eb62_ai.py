"""Private tutor settings, usage, explanation cache and chat turns."""

from alembic import op

revision = "d43ab197eb62"
down_revision = "a4c8e2f6b1d3"


def upgrade():
    op.execute("CREATE SCHEMA hatroom_ai")
    op.execute("REVOKE ALL ON SCHEMA hatroom_ai FROM PUBLIC")
    op.execute("""CREATE TABLE hatroom_ai.settings (
        singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
        question boolean NOT NULL DEFAULT true, general boolean NOT NULL DEFAULT true,
        free_limit int NOT NULL DEFAULT 5, premium_limit int NOT NULL DEFAULT 100,
        ciphertext text
    )""")
    op.execute("INSERT INTO hatroom_ai.settings DEFAULT VALUES")
    op.execute("""CREATE TABLE hatroom_ai.usage (
        student uuid REFERENCES public.users(id) ON DELETE CASCADE,
        day date, used int NOT NULL, PRIMARY KEY(student,day)
    )""")
    op.execute("""CREATE TABLE hatroom_ai.explanations (
        hash text PRIMARY KEY, answer text, lease uuid NOT NULL,
        started timestamptz NOT NULL DEFAULT now()
    )""")
    op.execute("""CREATE TABLE hatroom_ai.turns (
        student uuid REFERENCES public.users(id) ON DELETE CASCADE,
        thread text, id bigint GENERATED ALWAYS AS IDENTITY,
        message text NOT NULL, answer text NOT NULL,
        PRIMARY KEY(student,thread,id)
    )""")
    for table in ("settings", "usage", "explanations", "turns"):
        op.execute(f"ALTER TABLE hatroom_ai.{table} ENABLE ROW LEVEL SECURITY")


def downgrade():
    for table in ("turns", "explanations", "usage", "settings"):
        op.execute(f"DROP TABLE hatroom_ai.{table}")
    op.execute("DROP SCHEMA hatroom_ai")
