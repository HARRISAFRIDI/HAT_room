"""Study books students can read in HATroom (a PDF in the private storage bucket).

The Dogar Brothers USAT guide is shared with the publisher's permission. It is shown
to USAT students only; each open gets a short-lived signed link, so the file is never
public.
"""

from sqlalchemy.ext.asyncio import AsyncSession

from core.config import get_settings
from core.errors import AppError, not_found
from models.user import User
from services import storage_service
from services.memorize_service import _scope
from services.taxonomy import get_taxonomy

BOOKS: list[dict] = [
    {
        "slug": "dogar-usat",
        "exam": "USAT",
        "title": "USAT Preparation Guide",
        "publisher": "Dogar Brothers",
        "pages": 310,
        "path": "books/dogar-usat-guide.pdf",
        "order_url": "https://dogar.com.pk/books/sat/undergraduate-studies-admission-test-guide/",
    },
]
LINK_SECONDS = 6 * 3600  # long enough to read in one sitting

_PUBLIC = ("slug", "title", "publisher", "pages", "order_url")


async def _exam_code(db: AsyncSession, user: User) -> str | None:
    t = await get_taxonomy(db)
    exam_id, _ = _scope(t, user)
    exam = t.exams.get(exam_id) if exam_id else None
    return exam["code"] if exam else None


async def books_for(db: AsyncSession, user: User) -> list[dict]:
    """Books for the student's test, without links. Admins see every book."""
    code = await _exam_code(db, user)
    return [
        {k: b[k] for k in _PUBLIC}
        for b in BOOKS
        if user.role == "admin" or b["exam"] == code
    ]


async def open_book(db: AsyncSession, user: User, slug: str) -> dict:
    book = next((b for b in BOOKS if b["slug"] == slug), None)
    if book is None or slug not in {b["slug"] for b in await books_for(db, user)}:
        raise not_found("Book")
    if not get_settings().storage_enabled:
        raise AppError(503, "storage_disabled", "The book is not available right now. Try again later.")
    bucket = get_settings().storage_private_bucket
    url = await storage_service.create_signed_download(bucket, book["path"], expires_in=LINK_SECONDS)
    return {k: book[k] for k in _PUBLIC} | {"url": url}
