"""Discussion forum: students ask and answer; admins pin, lock, delete and block.

Students see the threads of their own test (HAT or USAT) plus threads posted for
everyone (exam_id NULL, e.g. announcements by the HATroom team). Text is stored and
shown as plain text: the pages never render it as HTML.
"""

import uuid

from sqlalchemy import delete, func, or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from core.errors import AppError, bad_request, forbidden, not_found
from core.rate_limit import enforce
from models import Category, Exam, ForumBan, ForumPost, ForumThread, User
from models.forum import FORUM_SECTIONS
from services.audit import audit

PAGE_SIZE = 20
MAX_POSTS_SHOWN = 300


def _is_admin(user: User) -> bool:
    return user.role == "admin"


async def _exam_id(db: AsyncSession, user: User) -> int | None:
    if user.target_exam_id:
        return user.target_exam_id
    if user.preferred_category_id:
        return (
            await db.execute(select(Category.exam_id).where(Category.id == user.preferred_category_id))
        ).scalar_one_or_none()
    return None


async def _banned(db: AsyncSession, user_id: uuid.UUID) -> ForumBan | None:
    return await db.get(ForumBan, user_id)


async def _ensure_can_post(db: AsyncSession, user: User) -> None:
    if _is_admin(user):
        return
    if await _banned(db, user.id):
        raise forbidden("An admin has stopped you from posting in the forum. You can still read it.")
    # 8 posts in 10 minutes is plenty for real discussion and stops floods.
    try:
        await enforce(db, f"forum:{user.id}", 8, 600)
    except AppError as exc:
        raise AppError(429, "rate_limited", "You are posting too fast. Please wait a few minutes.") from exc


def _clean(text: str, low: int, high: int, what: str) -> str:
    text = (text or "").strip()
    # Keep paragraphs, drop runs of blank lines.
    while "\n\n\n" in text:
        text = text.replace("\n\n\n", "\n\n")
    if len(text) < low:
        raise bad_request(f"{what} is too short.", "too_short")
    if len(text) > high:
        raise bad_request(f"{what} must be under {high} characters.", "too_long")
    return text


def _author(u: User | None) -> dict:
    if u is None:
        return {"id": None, "name": "Deleted user", "team": False}
    return {"id": str(u.id), "name": u.full_name, "team": u.role == "admin"}


def _thread_out(t: ForumThread, author: User | None, me: User, exam_code: str | None) -> dict:
    return {
        "id": t.id,
        "section": t.section,
        "title": t.title,
        "exam": exam_code,
        "author": _author(author),
        "pinned": t.pinned,
        "locked": t.locked,
        "reply_count": t.reply_count,
        "created_at": t.created_at,
        "last_activity_at": t.last_activity_at,
        "mine": author is not None and author.id == me.id,
    }


async def list_threads(
    db: AsyncSession,
    user: User,
    section: str | None,
    q: str | None,
    page: int,
    mine: bool,
) -> dict:
    stmt = select(ForumThread, User, Exam.code).outerjoin(User, User.id == ForumThread.user_id).outerjoin(
        Exam, Exam.id == ForumThread.exam_id
    )
    conds = []
    if not _is_admin(user):
        exam_id = await _exam_id(db, user)
        conds.append(or_(ForumThread.exam_id.is_(None), ForumThread.exam_id == exam_id))
    if section in FORUM_SECTIONS:
        conds.append(ForumThread.section == section)
    if mine:
        conds.append(ForumThread.user_id == user.id)
    if q and q.strip():
        like = f"%{q.strip()[:80]}%"
        conds.append(or_(ForumThread.title.ilike(like), ForumThread.body.ilike(like)))
    total = (await db.execute(select(func.count()).select_from(ForumThread).where(*conds))).scalar_one()
    rows = (
        await db.execute(
            stmt.where(*conds)
            .order_by(ForumThread.pinned.desc(), ForumThread.last_activity_at.desc())
            .limit(PAGE_SIZE)
            .offset((page - 1) * PAGE_SIZE)
        )
    ).all()
    return {
        "threads": [_thread_out(t, u, user, code) for t, u, code in rows],
        "total": total,
        "page": page,
        "page_size": PAGE_SIZE,
        "sections": list(FORUM_SECTIONS),
        "can_moderate": _is_admin(user),
        "banned": (not _is_admin(user)) and (await _banned(db, user.id)) is not None,
    }


async def create_thread(db: AsyncSession, user: User, section: str, title: str, body: str, everyone: bool) -> dict:
    if section not in FORUM_SECTIONS:
        raise bad_request("Choose a section.", "bad_section")
    title = _clean(title, 5, 160, "The title")
    body = _clean(body, 10, 5000, "Your question")
    await _ensure_can_post(db, user)
    # Admins may post for both tests at once (announcements).
    exam_id = None if (everyone and _is_admin(user)) else await _exam_id(db, user)
    t = ForumThread(user_id=user.id, exam_id=exam_id, section=section, title=title, body=body)
    db.add(t)
    await db.commit()
    return {"id": t.id}


async def _thread(db: AsyncSession, tid: int) -> ForumThread:
    t = await db.get(ForumThread, tid)
    if t is None:
        raise not_found("Thread")
    return t


async def get_thread(db: AsyncSession, user: User, tid: int) -> dict:
    t = await _thread(db, tid)
    author = await db.get(User, t.user_id)
    code = (await db.execute(select(Exam.code).where(Exam.id == t.exam_id))).scalar_one_or_none() if t.exam_id else None
    rows = (
        await db.execute(
            select(ForumPost, User)
            .outerjoin(User, User.id == ForumPost.user_id)
            .where(ForumPost.thread_id == tid)
            .order_by(ForumPost.id)
            .limit(MAX_POSTS_SHOWN)
        )
    ).all()
    admin = _is_admin(user)
    return {
        "thread": {**_thread_out(t, author, user, code), "body": t.body},
        "posts": [
            {
                "id": p.id,
                "body": p.body,
                "author": _author(u),
                "created_at": p.created_at,
                "mine": u is not None and u.id == user.id,
            }
            for p, u in rows
        ],
        "can_moderate": admin,
        "banned": (not admin) and (await _banned(db, user.id)) is not None,
    }


async def reply(db: AsyncSession, user: User, tid: int, body: str) -> dict:
    t = await _thread(db, tid)
    if t.locked and not _is_admin(user):
        raise AppError(409, "locked", "This thread is locked: no new replies.")
    body = _clean(body, 2, 5000, "Your reply")
    await _ensure_can_post(db, user)
    p = ForumPost(thread_id=tid, user_id=user.id, body=body)
    db.add(p)
    await db.execute(
        update(ForumThread)
        .where(ForumThread.id == tid)
        .values(reply_count=ForumThread.reply_count + 1, last_activity_at=func.now())
    )
    await db.commit()
    return {"id": p.id}


async def delete_thread(db: AsyncSession, user: User, tid: int) -> None:
    t = await _thread(db, tid)
    if t.user_id != user.id and not _is_admin(user):
        raise forbidden("You can only delete your own threads.")
    if t.user_id != user.id:
        audit(db, user, "forum.thread_delete", "forum_thread", tid, {"title": t.title, "author": str(t.user_id)})
    await db.delete(t)
    await db.commit()


async def delete_post(db: AsyncSession, user: User, pid: int) -> None:
    p = await db.get(ForumPost, pid)
    if p is None:
        raise not_found("Reply")
    if p.user_id != user.id and not _is_admin(user):
        raise forbidden("You can only delete your own replies.")
    if p.user_id != user.id:
        audit(db, user, "forum.post_delete", "forum_post", pid, {"thread": p.thread_id, "author": str(p.user_id)})
    await db.execute(
        update(ForumThread)
        .where(ForumThread.id == p.thread_id)
        .values(reply_count=func.greatest(ForumThread.reply_count - 1, 0))
    )
    await db.delete(p)
    await db.commit()


# ------------------------------------------------------------------ admin


async def set_flags(db: AsyncSession, admin: User, tid: int, pinned: bool | None, locked: bool | None) -> dict:
    t = await _thread(db, tid)
    if pinned is not None:
        t.pinned = pinned
    if locked is not None:
        t.locked = locked
    audit(db, admin, "forum.thread_flags", "forum_thread", tid, {"pinned": t.pinned, "locked": t.locked})
    await db.commit()
    return {"pinned": t.pinned, "locked": t.locked}


async def ban(db: AsyncSession, admin: User, user_id: uuid.UUID, reason: str | None, wipe: bool) -> dict:
    target = await db.get(User, user_id)
    if target is None:
        raise not_found("Student")
    if target.role == "admin":
        raise bad_request("Admins cannot be blocked.", "is_admin")
    if await _banned(db, user_id) is None:
        db.add(ForumBan(user_id=user_id, reason=(reason or "").strip()[:300] or None, banned_by=admin.id))
    removed = {"threads": 0, "posts": 0}
    if wipe:
        removed = await wipe_user(db, user_id)
    audit(db, admin, "forum.ban", "user", user_id, {"reason": reason, **removed})
    await db.commit()
    return {"banned": True, **removed}


async def wipe_user(db: AsyncSession, user_id: uuid.UUID) -> dict:
    """Delete everything a user posted, keeping reply counts right."""
    per_thread = (
        await db.execute(
            select(ForumPost.thread_id, func.count()).where(ForumPost.user_id == user_id).group_by(ForumPost.thread_id)
        )
    ).all()
    for thread_id, n in per_thread:
        await db.execute(
            update(ForumThread)
            .where(ForumThread.id == thread_id)
            .values(reply_count=func.greatest(ForumThread.reply_count - n, 0))
        )
    posts = (await db.execute(delete(ForumPost).where(ForumPost.user_id == user_id))).rowcount
    threads = (await db.execute(delete(ForumThread).where(ForumThread.user_id == user_id))).rowcount
    return {"threads": threads or 0, "posts": posts or 0}


async def unban(db: AsyncSession, admin: User, user_id: uuid.UUID) -> None:
    await db.execute(delete(ForumBan).where(ForumBan.user_id == user_id))
    audit(db, admin, "forum.unban", "user", user_id)
    await db.commit()


async def list_bans(db: AsyncSession) -> dict:
    rows = (
        await db.execute(
            select(ForumBan, User).join(User, User.id == ForumBan.user_id).order_by(ForumBan.created_at.desc())
        )
    ).all()
    return {
        "bans": [
            {"user_id": str(u.id), "name": u.full_name, "email": u.email, "reason": b.reason, "created_at": b.created_at}
            for b, u in rows
        ]
    }
