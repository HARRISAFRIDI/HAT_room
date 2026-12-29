import uuid
from datetime import date, datetime, time
from typing import Literal
from urllib.parse import urlsplit

from pydantic import BaseModel, Field, field_validator

from schemas.common import ORM, OptionLetter

QuestionStatus = Literal["draft", "published", "archived"]
Difficulty = Literal["easy", "medium", "hard"]


def _https_image(v: str | None) -> str | None:
    """Question images must be plain https links (no javascript:, data: or http:)."""
    if v is None or not v.strip():
        return None
    v = v.strip()
    parts = urlsplit(v)
    if parts.scheme != "https" or not parts.netloc or any(c.isspace() for c in v):
        raise ValueError("must be an https:// image link")
    return v


class QuestionContent(BaseModel):
    stem: str = Field(min_length=1, max_length=10000)
    image_url: str | None = Field(default=None, max_length=500)
    option_a: str = Field(min_length=1, max_length=2000)
    option_b: str = Field(min_length=1, max_length=2000)
    option_c: str = Field(min_length=1, max_length=2000)
    option_d: str = Field(min_length=1, max_length=2000)
    correct_option: OptionLetter
    explanation: str | None = Field(default=None, max_length=10000)
    solution: str | None = Field(default=None, max_length=20000)

    @field_validator("stem", "option_a", "option_b", "option_c", "option_d")
    @classmethod
    def _strip(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("must not be empty")
        return v

    @field_validator("image_url")
    @classmethod
    def _image(cls, v: str | None) -> str | None:
        return _https_image(v)


class QuestionIn(QuestionContent):
    exam_id: int
    subject_id: int
    topic_id: int | None = None
    difficulty: Difficulty = "medium"
    marks: int = Field(default=1, ge=1, le=10)
    status: QuestionStatus = "draft"
    source: str | None = Field(default=None, max_length=255)


class PaperQuestionEdit(QuestionContent, extra="forbid"):
    pass


class PaperReplacement(BaseModel, extra="forbid"):
    replacement_id: int = Field(gt=0)


class QuestionPatch(BaseModel):
    exam_id: int | None = None
    subject_id: int | None = None
    topic_id: int | None = None
    stem: str | None = Field(default=None, min_length=1, max_length=10000)
    image_url: str | None = Field(default=None, max_length=500)
    option_a: str | None = Field(default=None, min_length=1, max_length=2000)
    option_b: str | None = Field(default=None, min_length=1, max_length=2000)
    option_c: str | None = Field(default=None, min_length=1, max_length=2000)
    option_d: str | None = Field(default=None, min_length=1, max_length=2000)
    correct_option: OptionLetter | None = None
    explanation: str | None = None
    solution: str | None = None
    difficulty: Difficulty | None = None
    marks: int | None = Field(default=None, ge=1, le=10)
    status: QuestionStatus | None = None
    source: str | None = None

    @field_validator("image_url")
    @classmethod
    def _image(cls, v: str | None) -> str | None:
        return _https_image(v)


class QuestionAdminOut(ORM):
    id: int
    exam_id: int
    subject_id: int
    topic_id: int | None
    stem: str
    image_url: str | None
    option_a: str
    option_b: str
    option_c: str
    option_d: str
    correct_option: str
    explanation: str | None
    solution: str | None
    difficulty: str
    marks: int
    status: str
    source: str | None
    import_batch: str | None
    created_at: datetime
    updated_at: datetime
    published_at: datetime | None


class QuestionListItem(BaseModel):
    id: int
    exam: str
    subject: str
    topic: str | None
    stem: str
    correct_option: str
    difficulty: str
    status: str
    import_batch: str | None
    updated_at: datetime


class BulkStatusIn(BaseModel):
    ids: list[int] | None = Field(default=None, max_length=1000)
    batch: str | None = Field(default=None, max_length=40)
    status: QuestionStatus


class PublishDraftsIn(BaseModel):
    """Publish drafts in bulk: all of them, a random number, or a random percentage.

    The filters match the question-bank page, so "publish all" means all drafts shown there.
    """

    mode: Literal["all", "count", "percent"]
    value: int | None = Field(default=None, ge=1, le=100000)
    exam_id: int | None = None
    subject_id: int | None = None
    topic_id: int | None = None
    q: str | None = Field(default=None, max_length=200)
    batch: str | None = Field(default=None, max_length=40)
    dry_run: bool = False


class CategoryPatch(BaseModel):
    name: str | None = Field(default=None, max_length=120)
    description: str | None = None
    disciplines: list[str] | None = None
    mcq_duration_min: int | None = Field(default=None, ge=1, le=600)
    essay_duration_min: int | None = Field(default=None, ge=1, le=300)
    is_active: bool | None = None


class BlueprintPatch(BaseModel):
    mcq_count: int = Field(ge=1, le=200)



class ExamIn(BaseModel):
    """A test such as HAT or USAT (codes are upper case, e.g. NAT or GAT-GENERAL)."""

    code: str = Field(pattern="^[A-Z][A-Z0-9-]{1,15}$")
    name: str = Field(min_length=2, max_length=120)
    description: str | None = Field(default=None, max_length=2000)


class ExamPatch(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    description: str | None = Field(default=None, max_length=2000)
    sort_order: int | None = Field(default=None, ge=0, le=999)


class SectionIn(BaseModel):
    exam_id: int
    name: str = Field(min_length=2, max_length=120)
    kind: Literal["mcq", "essay"] = "mcq"


class SectionPatch(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    sort_order: int | None = Field(default=None, ge=0, le=999)


class CategoryIn(BaseModel):
    exam_id: int
    code: str = Field(pattern="^[A-Z][A-Z0-9-]{1,23}$")
    name: str = Field(min_length=2, max_length=120)
    description: str | None = Field(default=None, max_length=2000)
    mcq_duration_min: int = Field(ge=1, le=600)
    essay_duration_min: int | None = Field(default=None, ge=1, le=300)


class BlueprintIn(BaseModel):
    """One subject of a category's paper: which section it sits in and how many MCQs."""

    category_id: int
    section_id: int
    subject_id: int
    mcq_count: int = Field(ge=1, le=200)


class SubjectIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)


class TopicIn(BaseModel):
    subject_id: int
    name: str = Field(min_length=1, max_length=120)
    parent_id: int | None = None


class TopicPatch(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    is_active: bool | None = None
    sort_order: int | None = None


class MockTestIn(BaseModel):
    category: str = Field(max_length=24)
    title: str = Field(min_length=2, max_length=160)
    description: str | None = Field(default=None, max_length=2000)
    duration_min: int | None = Field(default=None, ge=1, le=600)


class MockTestPatch(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=160)
    description: str | None = None
    duration_min: int | None = Field(default=None, ge=1, le=600)
    year: int | None = Field(default=None, ge=1990, le=2100)
    held_on: date | None = None
    held_time: time | None = None
    status: QuestionStatus | None = None


class EssayTopicIn(BaseModel):
    exam: str = Field(default="USAT", pattern="^[A-Z][A-Z0-9-]{1,15}$")
    essay_type: Literal["argument", "narrative"]
    prompt: str = Field(min_length=5, max_length=2000)
    status: QuestionStatus = "published"


class EssayTopicPatch(BaseModel):
    prompt: str | None = Field(default=None, min_length=5, max_length=2000)
    status: QuestionStatus | None = None


class GradeIn(BaseModel):
    score: int = Field(ge=0, le=100)
    feedback: str | None = Field(default=None, max_length=5000)


class StudentPatch(BaseModel):
    is_active: bool | None = None
    role: Literal["student", "admin"] | None = None


class ImportUploadIn(BaseModel):
    filename: str = Field(min_length=1, max_length=255)
    size_bytes: int = Field(gt=0)


class UploadUrlIn(BaseModel):
    kind: Literal["paper", "answer_sheet", "solution", "question_image"]
    filename: str = Field(min_length=1, max_length=255)
    mime: str = Field(max_length=120)
    size_bytes: int = Field(gt=0)


class UploadUrlOut(BaseModel):
    file_id: uuid.UUID
    upload_url: str
    path: str
    public_url: str | None


class PaperIn(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    exam_id: int
    category_id: int | None = None
    section_id: int | None = None
    subject_id: int | None = None
    topic_id: int | None = None
    year: int | None = Field(default=None, ge=1990, le=2100)
    duration_min: int | None = Field(default=None, ge=1, le=600)
    total_marks: int | None = Field(default=None, ge=1, le=1000)
    paper_file_id: uuid.UUID
    answer_sheet_file_id: uuid.UUID | None = None
    solution_file_id: uuid.UUID | None = None
    status: QuestionStatus = "draft"


class PaperPatch(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=200)
    status: QuestionStatus | None = None
    answer_sheet_file_id: uuid.UUID | None = None
    solution_file_id: uuid.UUID | None = None
