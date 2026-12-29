"""Manage individual slots without changing shared bank questions or existing attempts."""

from sqlalchemy import func, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from core.errors import bad_request, conflict, not_found
from models import MockTest, MockTestQuestion, Question, User
from schemas.admin import PaperQuestionEdit, PaperReplacement
from services.audit import audit
from services.taxonomy import get_taxonomy


async def _slot(db: AsyncSession, mid: int, position: int, qid: int, *, lock: bool):
    paper = await db.get(MockTest, mid, with_for_update=lock)
    if not paper or paper.kind != "past_paper" or paper.status == "archived":
        raise not_found("Past paper")
    slot = await db.get(MockTestQuestion, (mid, position))
    if not slot or slot.question_id != qid:
        raise conflict("This paper has changed. Refresh before continuing.")
    question = await db.get(Question, qid, with_for_update=lock)
    return paper, slot, question


async def _eligible(db, paper, slot, original):
    taxonomy = await get_taxonomy(db)
    exam_id = taxonomy.categories[paper.category_id]["exam_id"]
    section = taxonomy.section_of_subject(paper.category_id, original.subject_id)
    if section != slot.section_id or original.exam_id != exam_id:
        raise bad_request("This subject does not match the paper's category and section.")
    used = select(MockTestQuestion.question_id).where(MockTestQuestion.mock_test_id == paper.id)
    return select(Question).where(
        Question.exam_id == exam_id,
        Question.subject_id == original.subject_id,
        Question.status == "published",
        Question.id.not_in(used),
    )


async def replacements(db: AsyncSession, mid: int, position: int, qid: int, q: str, page: int):
    paper, slot, original = await _slot(db, mid, position, qid, lock=False)
    stmt = await _eligible(db, paper, slot, original)
    if q.strip():
        stmt = stmt.where(Question.stem.icontains(q.strip(), autoescape=True))
    rows = (
        await db.scalars(stmt.order_by(Question.id.desc()).offset((page - 1) * 10).limit(11))
    ).all()
    return {
        "more": len(rows) > 10,
        "items": [
            {
                "question_id": r.id,
                "stem": r.stem,
                "image_url": r.image_url,
                "options": {"A": r.option_a, "B": r.option_b, "C": r.option_c, "D": r.option_d},
                "correct": r.correct_option,
                "explanation": r.explanation,
                "solution": r.solution,
            }
            for r in rows[:10]
        ],
    }


async def change(
    db: AsyncSession,
    admin: User,
    mid: int,
    position: int,
    qid: int,
    data: PaperReplacement | PaperQuestionEdit | None,
) -> None:
    paper, slot, original = await _slot(db, mid, position, qid, lock=True)
    details = {"position": position, "old_id": qid}
    if isinstance(data, PaperReplacement):
        stmt = await _eligible(db, paper, slot, original)
        candidate = await db.scalar(
            stmt.where(Question.id == data.replacement_id).with_for_update()
        )
        if not candidate:
            raise bad_request("Choose an unused published question from the same exam and subject.")
        slot.question_id = candidate.id
        details["new_id"] = candidate.id
        action = "replace"
    elif isinstance(data, PaperQuestionEdit):
        # A paper may reuse a bank question or share one with other papers.
        copy = Question(
            exam_id=original.exam_id,
            subject_id=original.subject_id,
            topic_id=original.topic_id,
            difficulty=original.difficulty,
            marks=original.marks,
            source=original.source,
            status="draft",
            created_by=admin.id,
            **data.model_dump(),
        )
        db.add(copy)
        await db.flush()
        slot.question_id = copy.id
        details["new_id"] = copy.id
        action = "edit"
    else:
        if paper.question_count <= 1:
            raise bad_request("A paper must contain at least one question. Replace it instead.")
        await db.delete(slot)
        await db.flush()
        # Stage later positions outside the positive range to avoid primary key collisions.
        shift = update(MockTestQuestion).where(MockTestQuestion.mock_test_id == mid)
        pos = MockTestQuestion.position
        await db.execute(shift.where(pos > position).values(position=-pos))
        await db.execute(shift.where(pos < 0).values(position=-pos - 1))
        paper.question_count = await db.scalar(
            select(func.count())
            .select_from(MockTestQuestion)
            .where(MockTestQuestion.mock_test_id == mid)
        )
        action = "remove"
    audit(db, admin, f"past_paper.question.{action}", "mock_test", mid, details)
    await db.commit()
