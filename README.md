# HATroom

HATroom is a free website where Pakistani students prepare for the **HAT** and **USAT** entry tests. When a student signs up, a short **onboarding** asks for their test (HAT or USAT), their category and a daily question goal. That choice is their **test track**: the dashboard, practice, quizzes and mocks then show only that test. They can switch track any time in **My Account**. The student:

- solves **past papers** (highlighted as *Must do* in the sidebar and on the dashboard): real papers for their own category only, timed like the test, with answers shown only after submitting. The page shows how many papers they have solved and their best score on each,
- takes a **full mock test** with the real timer and the official number of questions from each subject,
- practises **one section** at a time, or **one subject** inside a section that has several subjects, such as Physics in "Category Subjects" (there is no topic-wise practice, because each topic has only a few questions),
- writes the two **USAT essays**, either by typing them or by writing on paper and giving themselves a score (75%, 85% or a random 70–90%),
- sees a **result** with the score by section and subject, the correct answers and a solution for each question,
- takes **quizzes** (mixed or one subject, 10–30 questions, timed or untimed) with instant feedback and an explanation for each answer,
- filters **practice** by difficulty (easy, medium, hard),
- revises from the **Mistake Notebook**: every question they got wrong, skipped or flagged is kept there until they answer it correctly in a later session,
- follows their **dashboard**: progress through the question bank, study streak, accuracy, scores, weak subjects, daily and weekly goals, achievements, recent activity and suggestions based on their answers ("Strengthen Physics", "Revise 12 mistakes", "Take a full mock").

- follows a **study plan** (30-day, 14-day, or custom up to an exam date): every day has its tasks, such as subject practice, a mixed quiz, flashcards, an essay (USAT) and a full mock every 7th day followed by a mistake-revision day. The plan follows the category's official weightage and gives weak subjects extra days. The last third of the plan practises whole sections, like the real exam. A task is ticked when the student finishes the session started from it, or ticks it by hand,
- revises with **Memorize**: flashcard decks of vocabulary, formulas and important facts with **spaced repetition**. The student rates each card *Again*, *Hard*, *Good* or *Easy*, and the card comes back after 10 minutes, then 1 day, 3 days and longer gaps. A card with a gap of 3 weeks counts as mastered. Students only see decks for their test and for the subjects in their category.

- reads **Learn** lessons: short lessons per subject made of explanations, **tips**, **shortcut tricks**, **definitions**, **formulas**, **common mistakes** and **worked examples** (with a *Show solution* button). Each lesson shows its reading time, an outline, previous/next, *Mark as learned* and *Practise 10 MCQs* on the same subject. Students only see lessons for their test and the subjects in their category.

Admins write flashcard decks in **Admin → Flashcards** (paste many cards at once as `front | back | example` lines). A starter set of 8 decks (about 130 cards: vocabulary, algebra, geometry, physics, chemistry, analytical reasoning, computer science) comes with `python -m scripts.seed_starter`.

**Built in phases.** Phases 1 and 2 are live, plus **Past papers** and **Learn** from phase 3. Still marked **Soon**: the **Discussion Forum** (moderated by admins) and the More pages (syllabus, test dates, guides, FAQs, feedback). My Account shows the **Free plan**; a paid plan comes later.

**Admin → Import** first asks *what* is being uploaded:

1. **Practice, quizzes & mocks**: MCQs for the question bank (PDF, Word, TXT, CSV or Excel).
2. **Past paper**: the same MCQ formats, saved as one solvable paper with a title, year and time limit. Its questions stay out of the practice bank unless the admin also adds them.
3. **Learning lesson**: a DOCX or TXT file. Lines starting with `Tip:`, `Trick:`, `Definition:`, `Formula:`, `Note:`, `Remember:`, `Common mistake:`, `Example:` and `Solution:` become coloured cards; Word headings (or `#`, `##`) become the lesson title and sections; `Lesson:` lines split one file into several lessons.

Then it asks **1 · Test** and **2 · Category**. **3 · Subject** is optional: when it is empty, section headings in the file (for example *Quantitative Reasoning* or *Section 2: Physics*) and keywords decide each question's subject, choosing only among the category's subjects. Everything is saved as a draft with a preview, so the admin checks it before publishing.

The admin panel was redesigned from a Google Stitch design: overview with key numbers, a *Needs your attention* list, the question bank by subject and quick actions. Every admin page shows a loading skeleton at once while it loads.

Admins add questions (one by one, or by importing CSV, Excel, PDF, Word or text files), and can **edit, publish/unpublish or delete** any question from the question list. Deleting a question that students have already used archives it instead, so old results stay correct. Admins also build fixed mock papers, grade typed essays and manage students.

---

## 1. Frontend (what the student sees)

| What | Used | Why, in simple words |
|---|---|---|
| Framework | **Next.js 16** with React 19 | Builds the pages. Most pages are made on the server, so phones get a ready page quickly. |
| Language | **TypeScript** | JavaScript that checks types, so fewer bugs slip through. |
| Styling | **Tailwind CSS 4** | Styles are written as short class names. All colours live in one file: `frontend/app/globals.css`. |
| Icons | **Lucide** | Simple line icons. |
| Fonts | **Plus Jakarta Sans** for English, **Noto Nastaliq Urdu** for Urdu | Both are served by Next.js itself, not by Google. The Urdu font is large (about 160 KB), so it is not preloaded and only downloads on pages that show Urdu. |

**Design.** The look is clean and plain, so students don't have to work out how to use it.

- **Colours:** the main colour is royal blue (`#2563eb`) on white and a light cool grey, with amber for small highlights. Cards use six colour families (blue, violet, emerald, orange, sky, rose) from `frontend/lib/palette.ts`: each card gets its own gradient header or icon, so cards next to each other are easy to tell apart. White text is only placed on the darker gradient shades, so it stays readable.
- **Urdu:** a few short Urdu phrases appear in Nastaliq script on the landing page and dashboard, for example "آپ کا اگلا قدم یہیں سے شروع ہوتا ہے" and "السلام علیکم، خوش آمدید", so the site feels made for Pakistani students.
- **Phones and slow networks:** every page works on a phone. The exam screen saves answers as the student goes, so a dropped connection does not lose work.

- **Navigation:** a fixed left sidebar with icons, grouped into Prepare and Community, with My Account at the bottom. It can be collapsed to icons only (the choice is remembered), and on phones it opens as a drawer from a menu button.

**Main folders**

```
frontend/
├── app/            pages (public, login/register, student, admin, exam screen)
├── components/     shared pieces: buttons, cards, header, logo
├── features/       bigger parts: exam engine, essays, practice panel, admin forms
└── lib/            talking to the API, helpers
```

The browser only talks to the frontend. Requests to `/api/v1/*` are passed on to the backend, so the login cookie stays safe and there are no CORS problems.

## 2. Backend (the server)

| What | Used | Why, in simple words |
|---|---|---|
| Language | **Python 3.13** | |
| Web framework | **FastAPI** | Fast and simple, and it checks every request automatically. |
| Data checking | **Pydantic 2** | Describes what each request and response must look like. |
| Database access | **SQLAlchemy 2** (async) + **asyncpg** | Reads and writes PostgreSQL from Python. |
| Database changes | **Alembic** | Keeps a history of table changes ("migrations"). |
| Login | password hashing (bcrypt) + a signed token in an httpOnly cookie | Passwords are never stored as plain text. |
| File reading | parsers for PDF, DOCX, DOC, TXT, CSV and Excel | Turns uploaded question papers into MCQs. |

**How the code is arranged:** `api/routes` receives a request → `services` does the work → `models` are the database tables.

```
backend/
├── api/routes/     URLs (auth, catalog, attempts, results, admin)
├── services/       the real logic (mocks, scoring, essays, imports)
├── models/         database tables
├── schemas/        request/response shapes
├── migrations/     Alembic history
├── scripts/        seed data, create admin, checks
└── tests/          pytest tests
```

**Timers are on the server.** The server stores the deadline of each mock, so refreshing the page or changing the phone clock cannot add time.

## 3. Database, files and hosting

| What | Used |
|---|---|
| Database | **PostgreSQL** on **Supabase** |
| Files (question images, papers, answer sheets) | **Supabase Storage** |
| Hosting | **Vercel**: two projects from this one repository, `frontend/` and `backend/` |
| Checks on every push | **GitHub Actions** (`.github/workflows/ci.yml`) |

## 4. Run it on your computer

You need Python 3.13, Node 22+ and a PostgreSQL URL (Supabase or local).

```bash
# Backend
cd backend
python -m venv .venv
.venv/Scripts/activate              # Windows (macOS/Linux: source .venv/bin/activate)
pip install -r requirements-dev.txt
cp .env.example .env                # fill DATABASE_URL, DATABASE_URL_MIGRATIONS, SECRET_KEY
alembic upgrade head                # create the tables
python -m scripts.seed              # HAT/USAT categories, sections, subjects, weightage (+ starter flashcards)
python -m scripts.create_admin --email you@example.com --name "Your Name"
uvicorn main:app --reload --port 8000

# Frontend (new terminal)
cd frontend
npm install
cp .env.example .env.local          # API_PROXY_TARGET=http://127.0.0.1:8000
npm run dev                         # open http://localhost:3000
```

**Checks before you push**

```bash
cd backend  && ruff check . && pytest -q     # pytest needs TEST_DATABASE_URL (a throwaway database, it gets wiped)
cd frontend && npm run typecheck && npm run lint && npm run build
```


## HATroom AI tutor

Install backend requirements and run `python -m alembic upgrade head` from
`backend/` before serving the new routes. The migration creates a private
`hatroom_ai` schema with row security enabled. Use the schema owner for the
backend connection and keep this schema outside the Supabase Data API.

Configure `AI_MASTER_KEY` as a random base64-encoded 32-byte backend secret
(see `backend/.env.example`). Keep it stable across deployments and instances
sharing a database. Super admins can add and remove Gemini keys in **Admin > AI settings**.
The backend verifies each key before saving it with AES-GCM encryption.
If Gemini rejects a key or reports a quota limit, HatBot tries the next key
before streaming any text. A successful backup becomes primary. Retries count
as one student request. If the master key changes, re-enter the Gemini keys
and remove the unreadable entries. Never set these secrets in the frontend.
The optional encrypted local bootstrap only works with its matching master key.

The two switches control the general assistant and MCQ tutor separately.
Both share the daily allowance, resetting at midnight in Pakistan. A new
explanation costs one request. General messages and follow-ups cost one each
and may make two provider calls for classification and generation. Rejected
messages count toward the limit. Provider failures are refunded. Reading
history and cached explanations is free.

The general assistant also handles four page actions. Dashboard readiness uses
subject progress and up to five submitted mocks for the current category.
The Mistake Notebook sends up to 15 recent unresolved incorrect answers,
including the chosen and correct option text. Study Plan suggests changes
for up to seven days without editing saved tasks. Learn sends up to 12,000
characters of the unlocked lesson body. Each new report costs one request.
Reopening the same report with unchanged inputs loads its saved conversation
for free. MCQ explanations remain under the separate question switch.

The service authorizes each question through the signed-in student's checked
practice answer or submitted attempt. Cache keys include the question content
and `EXPLANATION_VERSION` in `backend/services/ai/service.py`. Bump that version
when changing the initial teaching instructions. Only text is sent for diagram
questions. Chat turns are stored per student and thread. Admins can search
saved chats by student name or email in **AI settings > User AI messages**.
The student sees the last 12 turns and up to five previous turns are sent to Gemini. Performance responses
can use scores and subject breakdowns from the student's last five submitted
mocks. Do not enable external LangGraph tracing with student data.

Run `python -m pytest tests/test_ai.py` against a disposable local test database.
The test fixture drops and recreates schemas. Never point TEST_DATABASE_URL
at a development or live database.
