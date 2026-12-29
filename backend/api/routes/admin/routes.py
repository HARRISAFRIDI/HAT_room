"""Admin API. Every route requires an authenticated admin (checked against the DB)."""

import uuid
from datetime import date, time
from typing import Literal

from fastapi import APIRouter, Depends, File, Form, Query, UploadFile

from api.dependencies import DB, AdminUser, require_admin
from core.config import get_settings
from core.errors import bad_request
from schemas.admin import (
    BlueprintIn,
    BlueprintPatch,
    BulkStatusIn,
    CategoryIn,
    CategoryPatch,
    EssayTopicIn,
    EssayTopicPatch,
    ExamIn,
    ExamPatch,
    GradeIn,
    ImportUploadIn,
    MockTestIn,
    MockTestPatch,
    PaperIn,
    PaperPatch,
    PaperQuestionEdit,
    PaperReplacement,
    PublishDraftsIn,
    QuestionAdminOut,
    QuestionIn,
    QuestionListItem,
    QuestionPatch,
    SectionIn,
    SectionPatch,
    StudentPatch,
    SubjectIn,
    TopicIn,
    TopicPatch,
    UploadUrlIn,
    UploadUrlOut,
)
from schemas.common import OkResponse, Page
from services import (
    admin_service,
    essay_service,
    import_files,
    import_service,
    paper_question_service,
    question_service,
    storage_service,
    student_insights_service,
)

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])


@router.get("/stats")
async def stats(db: DB) -> dict:
    return await admin_service.stats(db)


@router.get("/system")
async def system() -> dict:
    return {"storage_enabled": get_settings().storage_enabled}


# ---------------------------------------------------------------- taxonomy


@router.get("/taxonomy")
async def taxonomy(db: DB) -> dict:
    return await admin_service.taxonomy_tree(db)


@router.post("/exams", status_code=201)
async def create_exam(data: ExamIn, admin: AdminUser, db: DB) -> dict:
    return await admin_service.create_exam(db, admin, data)


@router.patch("/exams/{eid}", response_model=OkResponse)
async def patch_exam(eid: int, data: ExamPatch, admin: AdminUser, db: DB):
    await admin_service.patch_exam(db, admin, eid, data)
    return OkResponse()


@router.post("/sections", status_code=201)
async def create_section(data: SectionIn, admin: AdminUser, db: DB) -> dict:
    return await admin_service.create_section(db, admin, data)


@router.patch("/sections/{sid}", response_model=OkResponse)
async def patch_section(sid: int, data: SectionPatch, admin: AdminUser, db: DB):
    await admin_service.patch_section(db, admin, sid, data)
    return OkResponse()


@router.post("/categories", status_code=201)
async def create_category(data: CategoryIn, admin: AdminUser, db: DB) -> dict:
    return await admin_service.create_category(db, admin, data)


@router.post("/blueprints", status_code=201)
async def create_blueprint(data: BlueprintIn, admin: AdminUser, db: DB) -> dict:
    return await admin_service.create_blueprint(db, admin, data)


@router.delete("/blueprints/{bid}", response_model=OkResponse)
async def delete_blueprint(bid: int, admin: AdminUser, db: DB):
    await admin_service.delete_blueprint(db, admin, bid)
    return OkResponse()


@router.patch("/categories/{cid}", response_model=OkResponse)
async def patch_category(cid: int, data: CategoryPatch, admin: AdminUser, db: DB):
    await admin_service.patch_category(db, admin, cid, data)
    return OkResponse()


@router.patch("/blueprints/{bid}", response_model=OkResponse)
async def patch_blueprint(bid: int, data: BlueprintPatch, admin: AdminUser, db: DB):
    await admin_service.patch_blueprint(db, admin, bid, data)
    return OkResponse()


@router.post("/subjects", status_code=201)
async def create_subject(data: SubjectIn, admin: AdminUser, db: DB) -> dict:
    return await admin_service.create_subject(db, admin, data)


@router.post("/topics", status_code=201)
async def create_topic(data: TopicIn, admin: AdminUser, db: DB) -> dict:
    return await admin_service.create_topic(db, admin, data)


@router.patch("/topics/{tid}", response_model=OkResponse)
async def patch_topic(tid: int, data: TopicPatch, admin: AdminUser, db: DB):
    await admin_service.patch_topic(db, admin, tid, data)
    return OkResponse()


# ---------------------------------------------------------------- questions


@router.get("/questions", response_model=Page[QuestionListItem])
async def list_questions(
    db: DB,
    exam_id: int | None = None,
    subject_id: int | None = None,
    topic_id: int | None = None,
    status: str | None = Query(None, pattern="^(draft|published|archived)$"),
    q: str | None = Query(None, max_length=200),
    batch: str | None = Query(None, max_length=40),
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
):
    return await question_service.list_questions(
        db,
        exam_id=exam_id,
        subject_id=subject_id,
        topic_id=topic_id,
        status=status,
        q=q,
        batch=batch,
        page=page,
        page_size=page_size,
    )


@router.get("/questions/{qid}", response_model=QuestionAdminOut)
async def get_question(qid: int, db: DB):
    return await question_service.get_question(db, qid)


@router.post("/questions", response_model=QuestionAdminOut, status_code=201)
async def create_question(data: QuestionIn, admin: AdminUser, db: DB):
    return await question_service.create_question(db, admin, data)


@router.patch("/questions/{qid}", response_model=QuestionAdminOut)
async def update_question(qid: int, data: QuestionPatch, admin: AdminUser, db: DB):
    return await question_service.update_question(db, admin, qid, data)


@router.delete("/questions/{qid}")
async def delete_question(qid: int, admin: AdminUser, db: DB) -> dict:
    return await question_service.delete_question(db, admin, qid)


@router.post("/questions/publish-drafts")
async def publish_drafts(data: PublishDraftsIn, admin: AdminUser, db: DB) -> dict:
    return await question_service.publish_drafts(db, admin, data)


@router.post("/questions/bulk-status")
async def bulk_status(data: BulkStatusIn, admin: AdminUser, db: DB) -> dict:
    return {"updated": await question_service.bulk_status(db, admin, data)}


@router.post("/questions/import")
async def import_questions(
    admin: AdminUser,
    db: DB,
    file: UploadFile | None = File(None),
    answer_file: UploadFile | None = File(None),
    file_path: str | None = Form(None, max_length=200),
    answer_file_path: str | None = Form(None, max_length=200),
    exam: str | None = Form(None),
    subject: str | None = Form(None, max_length=120),
    topic: str | None = Form(None, max_length=120),
    category: str | None = Form(None, max_length=24),
    purpose: Literal["bank", "past_paper"] = Form("bank"),
    paper_title: str | None = Form(None, max_length=160),
    paper_year: int | None = Form(None, ge=1990, le=2100),
    paper_duration: int | None = Form(None, ge=1, le=600),
    paper_date: date | None = Form(None),
    paper_time: time | None = Form(None),
    publish: bool = Form(False),
    dry_run: bool = Form(True),
    create_topics: bool = Form(True),
    skip_invalid: bool = Form(False),
) -> dict:
    filename, data = await import_files.require_one(file, file_path, "upload.csv")
    answer = await import_files.read_one(answer_file, answer_file_path, "answers.pdf")
    result = await import_service.run_import(
        db,
        admin,
        filename=filename,
        data=data,
        default_exam=exam,
        default_subject=subject or None,
        default_topic=topic or None,
        answer_filename=answer[0] if answer else None,
        answer_data=answer[1] if answer else None,
        dry_run=dry_run,
        create_topics=create_topics,
        skip_invalid=skip_invalid,
        category=category or None,
        purpose=purpose,
        paper_title=paper_title,
        paper_year=paper_year,
        paper_duration=paper_duration,
        paper_date=paper_date,
        paper_time=paper_time,
        publish=publish,
    )
    if not dry_run:
        for p in (file_path, answer_file_path):
            if p:
                await storage_service.delete_import(p)
    return result


@router.post("/imports/upload-url")
async def import_upload_url(data: ImportUploadIn) -> dict:
    """Signed URL for an import file too big for the request body (4-5 MB)."""
    if data.size_bytes >= import_files.MAX_FILE_BYTES:
        raise bad_request(f"{data.filename} is over {import_files.MAX_FILE_MB} MB. Each file must be under {import_files.MAX_FILE_MB} MB.")
    path = storage_service.import_path(data.filename)
    url = await storage_service.create_signed_upload(get_settings().storage_private_bucket, path)
    return {"upload_url": url, "path": path}


# ---------------------------------------------------------------- mock tests


@router.get("/mock-tests")
async def list_mocks(
    db: DB, category: str | None = None, kind: Literal["mock", "past_paper"] = "mock"
) -> list[dict]:
    return await admin_service.list_mocks(db, category, kind)


@router.post("/mock-tests", status_code=201)
async def create_mock(data: MockTestIn, admin: AdminUser, db: DB) -> dict:
    return await admin_service.create_mock(db, admin, data)


@router.get("/mock-tests/{mid}")
async def mock_detail(mid: int, db: DB) -> dict:
    return await admin_service.mock_detail(db, mid)


_PAPER_SLOT = "/past-papers/{mid}/questions/{position}/{qid}"


@router.get(_PAPER_SLOT + "/replacements")
async def paper_replacements(
    mid: int, position: int, qid: int, db: DB,
    q: str = Query("", max_length=200), page: int = Query(1, ge=1),
) -> dict:
    return await paper_question_service.replacements(db, mid, position, qid, q, page)


@router.put(_PAPER_SLOT)
async def change_paper_question(
    mid: int, position: int, qid: int, data: PaperQuestionEdit | PaperReplacement,
    admin: AdminUser, db: DB,
) -> OkResponse:
    await paper_question_service.change(db, admin, mid, position, qid, data)
    return OkResponse()


@router.delete(_PAPER_SLOT)
async def remove_paper_question(
    mid: int, position: int, qid: int, admin: AdminUser, db: DB,
) -> OkResponse:
    await paper_question_service.change(db, admin, mid, position, qid, None)
    return OkResponse()


@router.patch("/mock-tests/{mid}", response_model=OkResponse)
async def patch_mock(mid: int, data: MockTestPatch, admin: AdminUser, db: DB):
    await admin_service.patch_mock(db, admin, mid, data)
    return OkResponse()


@router.delete("/mock-tests/{mid}", response_model=OkResponse)
async def delete_mock(mid: int, admin: AdminUser, db: DB):
    await admin_service.delete_mock(db, admin, mid)
    return OkResponse()


# ---------------------------------------------------------------- essays


@router.get("/essay-topics")
async def list_essay_topics(db: DB) -> list[dict]:
    return await admin_service.list_essay_topics(db)


@router.post("/essay-topics", status_code=201)
async def create_essay_topic(data: EssayTopicIn, admin: AdminUser, db: DB) -> dict:
    return await admin_service.create_essay_topic(db, admin, data)


@router.patch("/essay-topics/{eid}", response_model=OkResponse)
async def patch_essay_topic(eid: int, data: EssayTopicPatch, admin: AdminUser, db: DB):
    await admin_service.patch_essay_topic(db, admin, eid, data)
    return OkResponse()


@router.get("/essays")
async def grading_queue(
    db: DB,
    status: str = Query("submitted", pattern="^(submitted|graded|in_progress)$"),
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
) -> dict:
    return await essay_service.grading_queue(db, status, page, page_size)


@router.get("/essays/{attempt_id}")
async def attempt_essays(attempt_id: uuid.UUID, db: DB) -> dict:
    return await essay_service.attempt_essays_for_admin(db, attempt_id)


@router.post("/essays/submissions/{sid}/grade", response_model=OkResponse)
async def grade_essay(sid: int, data: GradeIn, admin: AdminUser, db: DB):
    await essay_service.grade(db, admin, sid, data.score, data.feedback)
    return OkResponse()


# ---------------------------------------------------------------- students


@router.get("/students")
async def list_students(
    db: DB,
    q: str | None = Query(None, max_length=120),
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
) -> dict:
    return await student_insights_service.list_students(db, q, page, page_size)


@router.get("/students/summary")
async def students_summary(db: DB) -> dict:
    """Charts for the student list: tests chosen, feature reach, signups, first choice."""
    return await student_insights_service.summary(db)


@router.get("/students/{uid}")
async def student_detail(uid: uuid.UUID, db: DB) -> dict:
    """Everything one student did: track, features, journey, scores, subjects, activity."""
    return await student_insights_service.student_detail(db, uid)


@router.patch("/students/{uid}", response_model=OkResponse)
async def patch_student(uid: uuid.UUID, data: StudentPatch, admin: AdminUser, db: DB):
    await admin_service.patch_student(db, admin, uid, data)
    return OkResponse()


# ---------------------------------------------------------------- files & papers


@router.post("/files/upload-url", response_model=UploadUrlOut)
async def upload_url(data: UploadUrlIn, admin: AdminUser, db: DB):
    return await admin_service.create_upload(
        db, admin, data.kind, data.filename, data.mime, data.size_bytes
    )


@router.post("/files/{file_id}/complete")
async def complete_upload(file_id: uuid.UUID, db: DB) -> dict:
    return await admin_service.complete_upload(db, file_id)


@router.get("/files/{file_id}/download")
async def download(file_id: uuid.UUID, db: DB) -> dict:
    return await admin_service.download_url(db, file_id)


@router.get("/papers")
async def list_papers(db: DB) -> list[dict]:
    return await admin_service.list_papers(db)


@router.post("/papers", status_code=201)
async def create_paper(data: PaperIn, admin: AdminUser, db: DB) -> dict:
    return await admin_service.create_paper(db, admin, data)


@router.patch("/papers/{pid}", response_model=OkResponse)
async def patch_paper(pid: int, data: PaperPatch, admin: AdminUser, db: DB):
    await admin_service.patch_paper(db, admin, pid, data)
    return OkResponse()
