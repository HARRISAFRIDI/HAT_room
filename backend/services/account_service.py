"""A student deletes their own account, with everything stored about them."""

from sqlalchemy import delete, text
from sqlalchemy.ext.asyncio import AsyncSession

from core.errors import bad_request, forbidden
from core.security import verify_password
from models import AuditLog, User
from services import forum_service


async def delete_account(db: AsyncSession, user: User, password: str | None) -> None:
    if user.role == "admin":
        raise forbidden("Admin accounts cannot be deleted here.")
    # Accounts made with Google may have no password; being signed in is enough for them.
    if user.password_hash is not None and not await verify_password(
        password or "", user.password_hash
    ):
        raise bad_request("Your password is incorrect.", "invalid_password")
    email = user.email
    # First the forum posts, so reply counts on other students' threads stay right.
    await forum_service.wipe_user(db, user.id)
    # The database removes the rest with the user row (ON DELETE CASCADE): tests, answers,
    # results, essays, bookmarks, flashcards, study plans, lessons, visits and payments.
    await db.execute(delete(User).where(User.id == user.id))
    await db.execute(
        text("DELETE FROM rate_limits WHERE key = :email OR key = :del"),
        {"email": f"login:email:{email}", "del": f"account-delete:{user.id}"},
    )
    # Only the fact that an account was deleted, with nothing that identifies the student.
    db.add(AuditLog(actor_id=None, action="account.delete", entity="user"))
    await db.commit()
