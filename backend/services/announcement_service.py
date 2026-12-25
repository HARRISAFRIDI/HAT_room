"""Announcements: the team posts news and test dates, students see those for their test."""

from datetime import UTC, date, datetime, timedelta, timezone

from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from core.errors import bad_request, not_found
from models import Announcement, User
from schemas.announcement import AnnouncementIn
from services.audit import audit
from services.taxonomy import get_taxonomy

PAKISTAN = timezone(timedelta(hours=5))  # no daylight saving


def _today() -> date:
    return datetime.now(PAKISTAN).date()


def _out(a: Announcement, exams: dict[int, dict], today: date) -> dict:
    return {
        "id": a.id,
        "kind": a.kind,
        "title": a.title,
        "body": a.body,
        "exam": exams[a.exam_id]["code"] if a.exam_id in exams else None,
        "test_date": a.test_date,
        "register_by": a.register_by,
        # Days from today in Pakistan; negative once the day has passed.
        "days_left": (a.test_date - today).days if a.test_date else None,
        "register_days_left": (a.register_by - today).days if a.register_by else None,
        "link_url": a.link_url,
        "pinned": a.pinned,
        "published": a.published,
        "published_at": a.published_at,
    }


async def for_student(db: AsyncSession, user: User) -> dict:
    """Upcoming test dates (soonest first) and everything else (pinned, then newest)."""
    t = await get_taxonomy(db)
    cat = t.categories.get(user.preferred_category_id) if user.preferred_category_id else None
    exam_id = cat["exam_id"] if cat else user.target_exam_id
    stmt = (
        select(Announcement)
        .where(Announcement.published.is_(True))
        .order_by(Announcement.pinned.desc(), Announcement.published_at.desc(), Announcement.id.desc())
        .limit(100)
    )
    if exam_id is not None:
        stmt = stmt.where(or_(Announcement.exam_id.is_(None), Announcement.exam_id == exam_id))
    today = _today()
    items = [_out(a, t.exams, today) for a in (await db.execute(stmt)).scalars()]
    upcoming = [i for i in items if i["kind"] == "test_date" and i["days_left"] >= 0]
    ids = {i["id"] for i in upcoming}
    return {
        "test_dates": sorted(upcoming, key=lambda i: i["test_date"]),
        "news": [i for i in items if i["id"] not in ids],
    }


async def admin_list(db: AsyncSession) -> list[dict]:
    t = await get_taxonomy(db)
    rows = await db.execute(select(Announcement).order_by(Announcement.id.desc()).limit(200))
    today = _today()
    return [_out(a, t.exams, today) for a in rows.scalars()]


async def _apply(db: AsyncSession, a: Announcement, data: AnnouncementIn) -> dict:
    t = await get_taxonomy(db)
    exam = t.exam_by_code.get(data.exam) if data.exam else None
    if data.exam and exam is None:
        raise bad_request("Choose a test from the list.", "unknown_exam")
    a.kind = data.kind
    a.title = data.title
    a.body = data.body
    a.exam_id = exam["id"] if exam else None
    is_date = data.kind == "test_date"
    a.test_date = data.test_date if is_date else None
    a.register_by = data.register_by if is_date else None
    a.link_url = data.link_url
    a.pinned = data.pinned
    a.published = data.published
    if a.published and a.published_at is None:
        a.published_at = datetime.now(UTC)
    return t.exams


async def create(db: AsyncSession, admin: User, data: AnnouncementIn) -> dict:
    a = Announcement(created_by=admin.id)
    exams = await _apply(db, a, data)
    db.add(a)
    await db.flush()
    audit(db, admin, "announcement.create", "announcement", a.id, {"title": a.title})
    await db.commit()
    return _out(a, exams, _today())


async def update(db: AsyncSession, admin: User, aid: int, data: AnnouncementIn) -> dict:
    a = await db.get(Announcement, aid)
    if a is None:
        raise not_found("Announcement")
    exams = await _apply(db, a, data)
    audit(db, admin, "announcement.update", "announcement", aid, {"title": a.title, "published": a.published})
    await db.commit()
    return _out(a, exams, _today())


async def remove(db: AsyncSession, admin: User, aid: int) -> None:
    a = await db.get(Announcement, aid)
    if a is None:
        raise not_found("Announcement")
    audit(db, admin, "announcement.delete", "announcement", aid, {"title": a.title})
    await db.delete(a)
    await db.commit()
