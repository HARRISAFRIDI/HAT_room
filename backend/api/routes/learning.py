from fastapi import APIRouter, Depends, File, Form, Query, Response, UploadFile

from api.dependencies import DB, AdminUser, CurrentUser, require_admin
from schemas.common import OkResponse
from schemas.learn import LessonDoneIn, LessonIdsIn, LessonPatch
from schemas.memorize import CardIn, CardPatch, DeckIn, DeckPatch, PlanIn, ReviewIn, TaskDoneIn
from services import (
    book_service,
    deck_admin_service,
    import_files,
    lesson_service,
    memorize_service,
    plan_service,
    storage_service,
)

router = APIRouter(tags=["learning"])
NO_STORE = "private, no-store"


# ---------------------------------------------------------------- learn


@router.get("/learn")
async def learn_home(user: CurrentUser, db: DB, response: Response) -> dict:
    response.headers["Cache-Control"] = NO_STORE
    return await lesson_service.home(db, user)


@router.get("/learn/lessons/{lesson_id}")
async def learn_lesson(lesson_id: int, user: CurrentUser, db: DB, response: Response) -> dict:
    response.headers["Cache-Control"] = NO_STORE
    return await lesson_service.lesson(db, user, lesson_id)


@router.get("/learn/books/{slug}")
async def learn_book(slug: str, user: CurrentUser, db: DB, response: Response) -> dict:
    """A short-lived link to read a study book (USAT students only for the Dogar guide)."""
    response.headers["Cache-Control"] = NO_STORE
    return await book_service.open_book(db, user, slug)


@router.put("/learn/lessons/{lesson_id}/done", response_model=OkResponse)
async def learn_done(lesson_id: int, data: LessonDoneIn, user: CurrentUser, db: DB):
    await lesson_service.set_done(db, user, lesson_id, data.done)
    return OkResponse()


# ---------------------------------------------------------------- memorize


@router.get("/memorize/decks")
async def memorize_decks(user: CurrentUser, db: DB, response: Response) -> dict:
    response.headers["Cache-Control"] = NO_STORE
    return await memorize_service.decks(db, user)


@router.get("/memorize/decks/{deck_id}")
async def memorize_deck(deck_id: int, user: CurrentUser, db: DB, response: Response) -> dict:
    response.headers["Cache-Control"] = NO_STORE
    return await memorize_service.deck_detail(db, user, deck_id)


@router.get("/memorize/queue")
async def memorize_queue(
    user: CurrentUser,
    db: DB,
    response: Response,
    deck_id: int | None = None,
    limit: int = Query(20, ge=1, le=100),
) -> dict:
    response.headers["Cache-Control"] = NO_STORE
    return await memorize_service.queue(db, user, deck_id, limit)


@router.post("/memorize/cards/{card_id}/review")
async def memorize_review(card_id: int, data: ReviewIn, user: CurrentUser, db: DB) -> dict:
    return await memorize_service.review(db, user, card_id, data.grade)


# ---------------------------------------------------------------- study plans


@router.get("/study-plans/current")
async def plan_current(user: CurrentUser, db: DB, response: Response) -> dict:
    response.headers["Cache-Control"] = NO_STORE
    return await plan_service.current(db, user)


@router.post("/study-plans", status_code=201)
async def plan_create(data: PlanIn, user: CurrentUser, db: DB) -> dict:
    return await plan_service.create(db, user, data)


@router.delete("/study-plans/current", response_model=OkResponse)
async def plan_archive(user: CurrentUser, db: DB):
    await plan_service.archive(db, user)
    return OkResponse()


@router.post("/study-plans/tasks/{task_id}/start")
async def plan_task_start(task_id: int, user: CurrentUser, db: DB) -> dict:
    return await plan_service.start(db, user, task_id)


@router.put("/study-plans/tasks/{task_id}/done")
async def plan_task_done(task_id: int, data: TaskDoneIn, user: CurrentUser, db: DB) -> dict:
    return await plan_service.set_done(db, user, task_id, data.done)


# ---------------------------------------------------------------- admin: decks

admin = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])


@admin.get("/decks")
async def admin_decks(db: DB) -> list[dict]:
    return await deck_admin_service.list_decks(db)


@admin.post("/decks", status_code=201)
async def admin_deck_create(data: DeckIn, user: AdminUser, db: DB) -> dict:
    return await deck_admin_service.create_deck(db, user, data)


@admin.get("/decks/{deck_id}")
async def admin_deck(deck_id: int, db: DB) -> dict:
    return await deck_admin_service.get_deck(db, deck_id)


@admin.patch("/decks/{deck_id}")
async def admin_deck_patch(deck_id: int, data: DeckPatch, user: AdminUser, db: DB) -> dict:
    return await deck_admin_service.patch_deck(db, user, deck_id, data)


@admin.delete("/decks/{deck_id}", response_model=OkResponse)
async def admin_deck_delete(deck_id: int, user: AdminUser, db: DB):
    await deck_admin_service.delete_deck(db, user, deck_id)
    return OkResponse()


@admin.post("/decks/{deck_id}/cards")
async def admin_cards_add(deck_id: int, data: CardIn, user: AdminUser, db: DB) -> dict:
    return await deck_admin_service.add_cards(db, user, deck_id, data)


@admin.patch("/cards/{card_id}")
async def admin_card_patch(card_id: int, data: CardPatch, user: AdminUser, db: DB) -> dict:
    return await deck_admin_service.patch_card(db, user, card_id, data)


@admin.delete("/cards/{card_id}", response_model=OkResponse)
async def admin_card_delete(card_id: int, user: AdminUser, db: DB):
    await deck_admin_service.delete_card(db, user, card_id)
    return OkResponse()


# ---------------------------------------------------------------- admin: lessons



@admin.post("/lessons/import")
async def import_lessons(
    admin_user: AdminUser,
    db: DB,
    file: UploadFile | None = File(None),
    file_path: str | None = Form(None, max_length=200),
    exam: str | None = Form(None),
    category: str | None = Form(None),
    subject: str | None = Form(None, max_length=120),
    title: str | None = Form(None, max_length=200),
    dry_run: bool = Form(True),
    publish: bool = Form(False),
) -> dict:
    filename, data = await import_files.require_one(file, file_path, "lesson.txt")
    result = await lesson_service.import_file(
        db,
        admin_user,
        filename=filename,
        data=data,
        exam=exam or None,
        category=category or None,
        subject=subject or None,
        title=title or None,
        dry_run=dry_run,
        publish=publish,
    )
    if not dry_run and file_path:
        await storage_service.delete_import(file_path)
    return result


@admin.get("/lessons")
async def admin_lessons(db: DB) -> list[dict]:
    return await lesson_service.admin_list(db)


@admin.post("/lessons/publish")
async def admin_publish_lessons(data: LessonIdsIn, admin_user: AdminUser, db: DB) -> dict:
    return {"updated": await lesson_service.admin_bulk_publish(db, admin_user, data.ids)}


@admin.get("/lessons/{lesson_id}")
async def admin_lesson(lesson_id: int, db: DB) -> dict:
    return await lesson_service.admin_get(db, lesson_id)


@admin.patch("/lessons/{lesson_id}", response_model=OkResponse)
async def admin_patch_lesson(lesson_id: int, data: LessonPatch, admin_user: AdminUser, db: DB):
    await lesson_service.admin_patch(db, admin_user, lesson_id, data)
    return OkResponse()


@admin.delete("/lessons/{lesson_id}", response_model=OkResponse)
async def admin_delete_lesson(lesson_id: int, admin_user: AdminUser, db: DB):
    await lesson_service.admin_delete(db, admin_user, lesson_id)
    return OkResponse()
