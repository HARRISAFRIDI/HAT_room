"""Admin: taxonomy editing, mock-test builder, essay topics, students, stats, papers."""

import uuid
from datetime import UTC, datetime

from sqlalchemy import delete, func, select, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from core.config import get_settings
from core.errors import bad_request, conflict, forbidden, not_found
from models import (
    Attempt,
    Blueprint,
    Category,
    Deck,
    EssaySubmission,
    EssayTopic,
    Exam,
    FileObject,
    Lesson,
    MockTest,
    MockTestQuestion,
    Paper,
    Question,
    Section,
    Subject,
    Topic,
    User,
)
from schemas.admin import (
    BlueprintIn,
    BlueprintPatch,
    CategoryIn,
    CategoryPatch,
    EssayTopicIn,
    EssayTopicPatch,
    ExamIn,
    ExamPatch,
    MockTestIn,
    MockTestPatch,
    PaperIn,
    PaperPatch,
    SectionIn,
    SectionPatch,
    StudentPatch,
    SubjectIn,
    TopicIn,
    TopicPatch,
)
from services import past_paper_rules, storage_service
from services import taxonomy as taxonomy_cache
from services.attempt_service import _generated_paper
from services.audit import audit
from services.student_insights_service import MODE_FEATURE_SQL
from services.taxonomy import get_taxonomy
from utils.text import slugify

# ------------------------------------------------------------------ stats


async def stats(db: AsyncSession) -> dict:
    q = select(
        select(func.count()).select_from(User).where(User.role == "student").scalar_subquery().label("students"),
        select(func.count()).select_from(Question).where(Question.status == "published").scalar_subquery().label("published"),
        select(func.count()).select_from(Question).where(Question.status == "draft").scalar_subquery().label("drafts"),
        select(func.count()).select_from(Attempt).scalar_subquery().label("attempts"),
        select(func.count())
        .select_from(Attempt)
        .where(Attempt.created_at > func.now() - func.make_interval(0, 0, 0, 1))
        .scalar_subquery()
        .label("attempts_24h"),
        select(func.count())
        .select_from(Attempt)
        .where(Attempt.essay_status == "submitted")
        .scalar_subquery()
        .label("essays_pending"),
        select(func.count()).select_from(MockTest).where(MockTest.status == "published", MockTest.kind == "mock").scalar_subquery().label("mocks"),
        select(func.count()).select_from(MockTest).where(MockTest.status == "published", MockTest.kind == "past_paper").scalar_subquery().label("past_papers"),
        select(func.count()).select_from(Lesson).where(Lesson.status == "published").scalar_subquery().label("lessons"),
        select(func.count()).select_from(Lesson).where(Lesson.status == "draft").scalar_subquery().label("lesson_drafts"),
        select(func.count()).select_from(Deck).where(Deck.status == "published").scalar_subquery().label("decks"),
        select(func.count()).select_from(User).where(User.role == "student", User.created_at > func.now() - func.make_interval(0, 0, 0, 7)).scalar_subquery().label("new_students_7d"),
    )
    row = (await db.execute(q)).one()
    t = await get_taxonomy(db)
    by_status = (
        await db.execute(
            select(Question.exam_id, Question.subject_id, Question.status, func.count()).group_by(
                Question.exam_id, Question.subject_id, Question.status
            )
        )
    ).all()
    by_subject = [(e, s, n) for e, s, status, n in by_status if status == "published"]
    # Every status per test and subject, for the "MCQs by test type" charts.
    bank_status: dict[tuple[int, int], dict] = {}
    for e, s, status, n in by_status:
        counts = bank_status.setdefault(
            (e, s), {"exam_id": e, "subject_id": s, "published": 0, "draft": 0, "archived": 0}
        )
        counts[status] = n
    # Overview charts: attempts per day (last 14 days, Pakistan time), the mode mix of the
    # last 30 days, and how many students picked each test.
    days = await db.execute(
        text(
            """
            SELECT d::date AS day, count(a.id) AS n
            FROM generate_series(
                (now() AT TIME ZONE 'Asia/Karachi')::date - 13,
                (now() AT TIME ZONE 'Asia/Karachi')::date, interval '1 day') AS d
            LEFT JOIN attempts a ON (a.started_at AT TIME ZONE 'Asia/Karachi')::date = d::date
            GROUP BY 1 ORDER BY 1
            """
        )
    )
    modes = await db.execute(
        text(
            f"""
            SELECT {MODE_FEATURE_SQL} AS feature, count(*) AS n FROM attempts a
            WHERE a.started_at > now() - interval '30 days' GROUP BY 1 ORDER BY 2 DESC
            """
        )
    )
    by_exam = await db.execute(
        text(
            """
            SELECT coalesce(c.exam_id, u.target_exam_id) AS exam_id, count(*) AS n
            FROM users u LEFT JOIN categories c ON c.id = u.preferred_category_id
            WHERE u.role = 'student' GROUP BY 1
            """
        )
    )
    return {
        **row._asdict(),
        "activity": [{"day": r["day"].isoformat(), "n": r["n"]} for r in days.mappings()],
        "modes": [{"feature": r["feature"], "n": r["n"]} for r in modes.mappings()],
        "students_by_exam": [
            {"exam": t.exams[r["exam_id"]]["code"] if r["exam_id"] in t.exams else None, "n": r["n"]}
            for r in by_exam.mappings()
        ],
        "bank": [
            {"exam": t.exams[e]["code"], "subject": t.subjects[s]["name"], "count": n}
            for e, s, n in sorted(by_subject, key=lambda x: (x[0], -x[2]))
        ],
        "bank_status": [bank_status[k] for k in sorted(bank_status)],
    }


# ------------------------------------------------------------------ taxonomy


async def taxonomy_tree(db: AsyncSession) -> dict:
    t = await get_taxonomy(db)
    topics = (
        await db.execute(select(Topic).order_by(Topic.subject_id, Topic.sort_order, Topic.name))
    ).scalars()
    return {
        "exams": list(t.exams.values()),
        "categories": list(t.categories.values()),
        "sections": list(t.sections.values()),
        "subjects": list(t.subjects.values()),
        "topics": [
            {
                "id": tp.id,
                "subject_id": tp.subject_id,
                "name": tp.name,
                "is_active": tp.is_active,
                "sort_order": tp.sort_order,
            }
            for tp in topics
        ],
        "blueprints": [
            {**b, "category_id": cid} for cid, rows in t.blueprints_by_category.items() for b in rows
        ],
        "counts": await _tree_counts(db),
    }


async def _tree_counts(db: AsyncSession) -> dict:
    """Numbers shown on the structure tree: students, papers and published MCQs."""
    students = await db.execute(
        text(
            "SELECT preferred_category_id AS id, count(*) AS n FROM users "
            "WHERE role = 'student' AND preferred_category_id IS NOT NULL GROUP BY 1"
        )
    )
    papers = await db.execute(
        text(
            "SELECT category_id AS id, kind, count(*) AS n FROM mock_tests "
            "WHERE status = 'published' GROUP BY 1, 2"
        )
    )
    bank = await db.execute(
        text(
            "SELECT exam_id, subject_id, count(*) AS n FROM questions "
            "WHERE status = 'published' GROUP BY 1, 2"
        )
    )
    per_cat: dict[str, dict[str, int]] = {}
    for r in students.mappings():
        per_cat.setdefault(str(r["id"]), {})["students"] = r["n"]
    for r in papers.mappings():
        key = "past_papers" if r["kind"] == "past_paper" else "mocks"
        c = per_cat.setdefault(str(r["id"]), {})
        c[key] = c.get(key, 0) + r["n"]
    return {
        "categories": per_cat,
        "bank": [
            {"exam_id": r["exam_id"], "subject_id": r["subject_id"], "n": r["n"]}
            for r in bank.mappings()
        ],
    }


async def _commit_taxonomy(db: AsyncSession, message: str) -> None:
    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        raise conflict(message) from exc
    taxonomy_cache.invalidate()


async def create_exam(db: AsyncSession, admin: User, data: ExamIn) -> dict:
    """A new test next to HAT and USAT. It starts empty: add sections and categories next."""
    order = (await db.execute(select(func.coalesce(func.max(Exam.sort_order), 0)))).scalar_one()
    e = Exam(
        code=data.code.upper(),
        name=data.name.strip(),
        description=data.description,
        sort_order=order + 1,
    )
    db.add(e)
    try:
        await db.flush()
    except IntegrityError as exc:
        await db.rollback()
        raise conflict("A test with this code already exists") from exc
    audit(db, admin, "exam.create", "exam", e.id, {"code": e.code})
    await _commit_taxonomy(db, "A test with this code already exists")
    return {"id": e.id, "code": e.code, "name": e.name}


async def patch_exam(db: AsyncSession, admin: User, eid: int, data: ExamPatch) -> None:
    e = await db.get(Exam, eid)
    if e is None:
        raise not_found("Exam")
    changes = data.model_dump(exclude_unset=True)
    for k, v in changes.items():
        setattr(e, k, v.strip() if isinstance(v, str) and k == "name" else v)
    audit(db, admin, "exam.update", "exam", eid, changes)
    await _commit_taxonomy(db, "Could not update the test")


async def create_section(db: AsyncSession, admin: User, data: SectionIn) -> dict:
    if await db.get(Exam, data.exam_id) is None:
        raise not_found("Exam")
    order = (
        await db.execute(
            select(func.coalesce(func.max(Section.sort_order), 0)).where(
                Section.exam_id == data.exam_id
            )
        )
    ).scalar_one()
    s = Section(
        exam_id=data.exam_id,
        code=slugify(data.name)[:32],
        name=data.name.strip(),
        kind=data.kind,
        sort_order=order + 1,
    )
    db.add(s)
    try:
        await db.flush()
    except IntegrityError as exc:
        await db.rollback()
        raise conflict("This test already has a section with that name") from exc
    audit(db, admin, "section.create", "section", s.id)
    await _commit_taxonomy(db, "This test already has a section with that name")
    return {"id": s.id, "exam_id": s.exam_id, "code": s.code, "name": s.name, "kind": s.kind}


async def patch_section(db: AsyncSession, admin: User, sid: int, data: SectionPatch) -> None:
    s = await db.get(Section, sid)
    if s is None:
        raise not_found("Section")
    changes = data.model_dump(exclude_unset=True)
    for k, v in changes.items():
        setattr(s, k, v.strip() if isinstance(v, str) else v)
    audit(db, admin, "section.update", "section", sid, changes)
    await _commit_taxonomy(db, "Could not update the section")


async def create_category(db: AsyncSession, admin: User, data: CategoryIn) -> dict:
    if await db.get(Exam, data.exam_id) is None:
        raise not_found("Exam")
    order = (
        await db.execute(
            select(func.coalesce(func.max(Category.sort_order), 0)).where(
                Category.exam_id == data.exam_id
            )
        )
    ).scalar_one()
    c = Category(
        exam_id=data.exam_id,
        code=data.code.upper(),
        name=data.name.strip(),
        description=data.description,
        disciplines=[],
        mcq_duration_min=data.mcq_duration_min,
        essay_duration_min=data.essay_duration_min,
        sort_order=order + 1,
    )
    db.add(c)
    try:
        await db.flush()
    except IntegrityError as exc:
        await db.rollback()
        raise conflict("A category with this code already exists") from exc
    audit(db, admin, "category.create", "category", c.id, {"code": c.code})
    await _commit_taxonomy(db, "A category with this code already exists")
    return {"id": c.id, "code": c.code, "name": c.name}


async def create_blueprint(db: AsyncSession, admin: User, data: BlueprintIn) -> dict:
    """Add a subject to a category's paper, inside one of its test's sections."""
    cat = await db.get(Category, data.category_id)
    if cat is None:
        raise not_found("Category")
    sec = await db.get(Section, data.section_id)
    if sec is None or sec.exam_id != cat.exam_id:
        raise bad_request("That section belongs to another test")
    if sec.kind != "mcq":
        raise bad_request("Subjects can only go in an MCQ section")
    if await db.get(Subject, data.subject_id) is None:
        raise not_found("Subject")
    order = (
        await db.execute(
            select(func.coalesce(func.max(Blueprint.sort_order), 0)).where(
                Blueprint.category_id == cat.id, Blueprint.section_id == sec.id
            )
        )
    ).scalar_one()
    bp = Blueprint(
        category_id=cat.id,
        section_id=sec.id,
        subject_id=data.subject_id,
        mcq_count=data.mcq_count,
        sort_order=order + 1,
    )
    db.add(bp)
    try:
        await db.flush()
    except IntegrityError as exc:
        await db.rollback()
        raise conflict("This subject is already in the category's paper") from exc
    audit(db, admin, "blueprint.create", "blueprint", bp.id)
    await _commit_taxonomy(db, "This subject is already in the category's paper")
    return {"id": bp.id}


async def delete_blueprint(db: AsyncSession, admin: User, bid: int) -> None:
    bp = await db.get(Blueprint, bid)
    if bp is None:
        raise not_found("Blueprint")
    await db.delete(bp)
    audit(db, admin, "blueprint.delete", "blueprint", bid)
    await _commit_taxonomy(db, "Could not remove the subject")


async def patch_category(db: AsyncSession, admin: User, cid: int, data: CategoryPatch) -> None:
    cat = await db.get(Category, cid)
    if cat is None:
        raise not_found("Category")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(cat, k, v)
    audit(db, admin, "category.update", "category", cid, data.model_dump(exclude_unset=True))
    await db.commit()
    taxonomy_cache.invalidate()


async def patch_blueprint(db: AsyncSession, admin: User, bid: int, data: BlueprintPatch) -> None:
    bp = await db.get(Blueprint, bid)
    if bp is None:
        raise not_found("Blueprint")
    bp.mcq_count = data.mcq_count
    audit(db, admin, "blueprint.update", "blueprint", bid, {"mcq_count": data.mcq_count})
    await db.commit()
    taxonomy_cache.invalidate()


async def create_subject(db: AsyncSession, admin: User, data: SubjectIn) -> dict:
    s = Subject(name=data.name.strip(), slug=slugify(data.name))
    db.add(s)
    try:
        await db.flush()
    except IntegrityError as exc:
        await db.rollback()
        raise conflict("A subject with this name already exists") from exc
    audit(db, admin, "subject.create", "subject", s.id)
    await db.commit()
    taxonomy_cache.invalidate()
    return {"id": s.id, "slug": s.slug, "name": s.name}


async def create_topic(db: AsyncSession, admin: User, data: TopicIn) -> dict:
    if await db.get(Subject, data.subject_id) is None:
        raise not_found("Subject")
    tp = Topic(
        subject_id=data.subject_id,
        name=data.name.strip(),
        slug=slugify(data.name),
        parent_id=data.parent_id,
    )
    db.add(tp)
    try:
        await db.flush()
    except IntegrityError as exc:
        await db.rollback()
        raise conflict("This topic already exists for the subject") from exc
    audit(db, admin, "topic.create", "topic", tp.id)
    await db.commit()
    taxonomy_cache.invalidate()
    return {"id": tp.id, "subject_id": tp.subject_id, "name": tp.name, "is_active": True}


async def patch_topic(db: AsyncSession, admin: User, tid: int, data: TopicPatch) -> None:
    tp = await db.get(Topic, tid)
    if tp is None:
        raise not_found("Topic")
    changes = data.model_dump(exclude_unset=True)
    if "name" in changes:
        tp.name = changes["name"].strip()
        tp.slug = slugify(tp.name)
    if "is_active" in changes:
        tp.is_active = changes["is_active"]
    if "sort_order" in changes:
        tp.sort_order = changes["sort_order"]
    audit(db, admin, "topic.update", "topic", tid, changes)
    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        raise conflict("Another topic already has this name") from exc
    taxonomy_cache.invalidate()


# ------------------------------------------------------------------ mock tests


async def list_mocks(db: AsyncSession, category: str | None, kind: str = "mock") -> list[dict]:
    t = await get_taxonomy(db)
    stmt = (
        select(MockTest)
        .where(MockTest.status != "archived", MockTest.kind == kind)
        .order_by(MockTest.id.desc())
    )
    if category:
        stmt = stmt.where(MockTest.category_id == t.category(category)["id"])
    return [
        {
            "id": m.id,
            "category_code": t.categories[m.category_id]["code"],
            "exam": t.exams[t.categories[m.category_id]["exam_id"]]["code"],
            "kind": m.kind,
            "year": m.year,
            "held_on": m.held_on,
            "held_time": m.held_time,
            "title": m.title,
            "description": m.description,
            "status": m.status,
            "duration_min": m.duration_min,
            "question_count": m.question_count,
            "created_at": m.created_at,
            "published_at": m.published_at,
        }
        for m in (await db.execute(stmt if kind == "past_paper" else stmt.limit(200))).scalars()
    ]


async def create_mock(db: AsyncSession, admin: User, data: MockTestIn) -> dict:
    t = await get_taxonomy(db)
    cat = t.category(data.category)
    paper = await _generated_paper(db, t, cat)
    if not paper:
        raise bad_request("No published questions are available for this category yet.")
    m = MockTest(
        category_id=cat["id"],
        title=data.title.strip(),
        description=data.description,
        duration_min=data.duration_min or cat["mcq_duration_min"],
        question_count=len(paper),
        created_by=admin.id,
    )
    db.add(m)
    await db.flush()
    db.add_all(
        MockTestQuestion(
            mock_test_id=m.id, position=i, question_id=r["question_id"], section_id=r["section_id"]
        )
        for i, r in enumerate(paper, start=1)
    )
    audit(db, admin, "mock.create", "mock_test", m.id, {"questions": len(paper)})
    await db.commit()
    expected = sum(r["mcq_count"] for r in t.blueprint(cat["id"]))
    return {"id": m.id, "question_count": len(paper), "expected": expected}


async def mock_detail(db: AsyncSession, mock_id: int) -> dict:
    t = await get_taxonomy(db)
    m = await db.get(MockTest, mock_id)
    if m is None:
        raise not_found("Mock test")
    rows = (
        await db.execute(
            select(
                MockTestQuestion.position,
                MockTestQuestion.section_id,
                Question.id,
                Question.subject_id,
                Question.stem,
                Question.image_url,
                Question.explanation,
                Question.solution,
                Question.option_a,
                Question.option_b,
                Question.option_c,
                Question.option_d,
                Question.correct_option,
                Question.status,
            )
            .join(Question, Question.id == MockTestQuestion.question_id)
            .where(MockTestQuestion.mock_test_id == mock_id)
            .order_by(MockTestQuestion.position)
        )
    ).all()
    return {
        "id": m.id,
        "category_code": t.categories[m.category_id]["code"],
        "kind": m.kind,
        "year": m.year,
        "held_on": m.held_on,
        "held_time": m.held_time,
        "title": m.title,
        "description": m.description,
        "status": m.status,
        "duration_min": m.duration_min,
        "question_count": m.question_count,
        "drafts": sum(1 for r in rows if r.status == "draft"),
        "questions": [
            {
                "position": r.position,
                "question_id": r.id,
                "section": t.sections[r.section_id]["name"],
                "subject": t.subjects[r.subject_id]["name"],
                "stem": r.stem,
                "image_url": r.image_url,
                "explanation": r.explanation,
                "solution": r.solution,
                "options": {"A": r.option_a, "B": r.option_b, "C": r.option_c, "D": r.option_d},
                "correct": r.correct_option,
                "status": r.status,
            }
            for r in rows
        ],
    }


async def patch_mock(db: AsyncSession, admin: User, mock_id: int, data: MockTestPatch) -> None:
    m = await db.get(MockTest, mock_id)
    if m is None:
        raise not_found("Mock test")
    changes = data.model_dump(exclude_unset=True)
    if m.kind == "past_paper":
        past_paper_rules.check(changes.get("title"), changes.get("year"), changes.get("held_on"))
    for k, v in changes.items():
        setattr(m, k, v)
    if changes.get("status") == "published" and m.published_at is None:
        m.published_at = datetime.now(UTC)
    audit(db, admin, "mock.update", "mock_test", mock_id, changes)
    await db.commit()


async def delete_mock(db: AsyncSession, admin: User, mock_id: int) -> None:
    m = await db.get(MockTest, mock_id)
    if m is None:
        raise not_found("Mock test")
    used = await db.scalar(select(func.count()).where(Attempt.mock_test_id == mock_id))
    if used:
        m.status = "archived"  # keep history intact
    else:
        await db.execute(delete(MockTest).where(MockTest.id == mock_id))
    audit(db, admin, "mock.delete", "mock_test", mock_id)
    await db.commit()


# ------------------------------------------------------------------ essay topics


async def list_essay_topics(db: AsyncSession) -> list[dict]:
    t = await get_taxonomy(db)
    rows = (
        await db.execute(
            select(EssayTopic)
            .where(EssayTopic.status != "archived")
            .order_by(EssayTopic.essay_type, EssayTopic.id.desc())
        )
    ).scalars()
    return [
        {
            "id": e.id,
            "exam": t.exams[e.exam_id]["code"],
            "essay_type": e.essay_type,
            "prompt": e.prompt,
            "status": e.status,
        }
        for e in rows
    ]


async def create_essay_topic(db: AsyncSession, admin: User, data: EssayTopicIn) -> dict:
    t = await get_taxonomy(db)
    if data.exam not in t.exam_by_code:
        raise not_found("Exam")
    e = EssayTopic(
        exam_id=t.exam_by_code[data.exam]["id"],
        essay_type=data.essay_type,
        prompt=data.prompt.strip(),
        status=data.status,
        created_by=admin.id,
    )
    db.add(e)
    await db.flush()
    audit(db, admin, "essay_topic.create", "essay_topic", e.id)
    await db.commit()
    return {"id": e.id}


async def patch_essay_topic(db: AsyncSession, admin: User, eid: int, data: EssayTopicPatch) -> None:
    e = await db.get(EssayTopic, eid)
    if e is None:
        raise not_found("Essay topic")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(e, k, v.strip() if isinstance(v, str) else v)
    audit(db, admin, "essay_topic.update", "essay_topic", eid)
    await db.commit()


# ------------------------------------------------------------------ students


async def patch_student(db: AsyncSession, admin: User, uid: uuid.UUID, data: StudentPatch) -> None:
    user = await db.get(User, uid)
    if user is None:
        raise not_found("User")
    if user.id == admin.id:
        raise bad_request("You cannot change your own account here.")
    changes = data.model_dump(exclude_unset=True)
    settings = get_settings()
    if settings.is_super_admin(user.role, user.email):
        raise forbidden("The super admin account cannot be changed.")
    if "role" in changes and not settings.is_super_admin(admin.role, admin.email):
        raise forbidden("Only the super admin can make or remove admins.")
    for k, v in changes.items():
        setattr(user, k, v)
    user.token_version += 1  # force re-login with new permissions
    audit(db, admin, "user.update", "user", uid, changes)
    await db.commit()


# ------------------------------------------------------------------ files & papers


async def create_upload(db: AsyncSession, admin: User, kind: str, filename: str, mime: str, size: int) -> dict:
    storage_service.validate(kind, filename, mime, size)
    bucket = storage_service.bucket_for(kind)
    path = storage_service.build_path(kind, filename)
    upload_url = await storage_service.create_signed_upload(bucket, path)
    f = FileObject(
        bucket=bucket,
        path=path,
        kind=kind,
        original_name=filename,
        mime=mime,
        size_bytes=size,
        uploaded_by=admin.id,
    )
    db.add(f)
    await db.commit()
    return {
        "file_id": f.id,
        "upload_url": upload_url,
        "path": path,
        "public_url": storage_service.public_url(bucket, path) if kind == "question_image" else None,
    }


async def complete_upload(db: AsyncSession, file_id: uuid.UUID) -> dict:
    f = await db.get(FileObject, file_id)
    if f is None:
        raise not_found("File")
    if not await storage_service.object_exists(f.bucket, f.path):
        raise bad_request("The file was not uploaded. Please retry.", "upload_missing")
    f.status = "uploaded"
    await db.commit()
    return {"file_id": f.id, "status": f.status}


async def download_url(db: AsyncSession, file_id: uuid.UUID) -> dict:
    f = await db.get(FileObject, file_id)
    if f is None:
        raise not_found("File")
    return {"url": await storage_service.create_signed_download(f.bucket, f.path)}


async def list_papers(db: AsyncSession) -> list[dict]:
    t = await get_taxonomy(db)
    papers = (
        await db.execute(select(Paper).where(Paper.status != "archived").order_by(Paper.id.desc()).limit(200))
    ).scalars().all()
    file_ids = {
        fid
        for p in papers
        for fid in (p.paper_file_id, p.answer_sheet_file_id, p.solution_file_id)
        if fid
    }
    files = {}
    if file_ids:
        files = {
            f.id: f
            for f in (await db.execute(select(FileObject).where(FileObject.id.in_(file_ids)))).scalars()
        }

    def fdesc(fid):
        f = files.get(fid) if fid else None
        return {"id": f.id, "name": f.original_name, "size": f.size_bytes, "status": f.status} if f else None

    return [
        {
            "id": p.id,
            "title": p.title,
            "exam": t.exams[p.exam_id]["code"],
            "category": t.categories[p.category_id]["code"] if p.category_id else None,
            "subject": t.subjects[p.subject_id]["name"] if p.subject_id in t.subjects else None,
            "year": p.year,
            "duration_min": p.duration_min,
            "total_marks": p.total_marks,
            "status": p.status,
            "paper": fdesc(p.paper_file_id),
            "answer_sheet": fdesc(p.answer_sheet_file_id),
            "solution": fdesc(p.solution_file_id),
            "created_at": p.created_at,
        }
        for p in papers
    ]


async def create_paper(db: AsyncSession, admin: User, data: PaperIn) -> dict:
    expected = {
        data.paper_file_id: "paper",
        data.answer_sheet_file_id: "answer_sheet",
        data.solution_file_id: "solution",
    }
    for fid, kind in expected.items():
        if fid is None:
            continue
        f = await db.get(FileObject, fid)
        if f is None or f.kind != kind:
            raise bad_request(f"Invalid {kind.replace('_', ' ')} file")
    p = Paper(**data.model_dump(), created_by=admin.id)
    db.add(p)
    await db.flush()
    audit(db, admin, "paper.create", "paper", p.id)
    await db.commit()
    return {"id": p.id}


async def patch_paper(db: AsyncSession, admin: User, pid: int, data: PaperPatch) -> None:
    p = await db.get(Paper, pid)
    if p is None:
        raise not_found("Paper")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(p, k, v)
    audit(db, admin, "paper.update", "paper", pid)
    await db.commit()


async def essay_submission_count(db: AsyncSession) -> int:
    return await db.scalar(
        select(func.count()).select_from(EssaySubmission).where(EssaySubmission.status == "submitted")
    ) or 0
