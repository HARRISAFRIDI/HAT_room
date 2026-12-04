# HATroom QA suite

Playwright end-to-end, security and UI tests. They run against a **local test stack**, never production.

## Run

1. Start PostgreSQL and create an empty database `hatroom_qa` (port 55432 by default).
2. In `backend/`: `alembic upgrade head`, `python -m scripts.seed`, then
   `python -m scripts.create_admin --email qa.admin@hatroom-qa.com --name "QA Admin" --password "QaAdmin#2026pass"`,
   then start the API on port 8000 with `DATABASE_URL` pointing at `hatroom_qa` and `ENVIRONMENT=development`.
3. In `frontend/`: `npm run build` then `npx next start -p 3006`.
4. Here: `npm install`, then `npx playwright test`, then `npm run report` (writes the CSV and Markdown reports).

The global setup seeds a question bank, a past paper, a lesson and two students. Admin credentials can be overridden with `QA_ADMIN_EMAIL` and `QA_ADMIN_PASSWORD`.

## Output

`reports/`: `test-report.html`, `test-cases-report.csv`, `bug-report.csv`, `summary-report.md`, `security-report.md`, plus `screenshots/`, `traces/` and `logs/`.
