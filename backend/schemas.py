from typing import Literal

from pydantic import BaseModel, Field

RequirementKey = Literal[
    "purpose",
    "pages",
    "features",
    "deadline",
    "content_responsibility",
]

RequirementStatus = Literal["confirmed", "unclear", "missing"]

REQUIRED_KEYS: tuple[RequirementKey, ...] = (
    "purpose",
    "pages",
    "features",
    "deadline",
    "content_responsibility",
)

FIELD_LABELS: dict[RequirementKey, str] = {
    "purpose": "Purpose",
    "pages": "Pages",
    "features": "Features",
    "deadline": "Deadline",
    "content_responsibility": "Content responsibility",
}


class AnalyzeRequest(BaseModel):
    message: str = Field(default="", max_length=15000)


class RequirementItem(BaseModel):
    key: RequirementKey
    label: str
    status: RequirementStatus
    summary: str = ""
    source_sentence: str | None = None
    reason: str | None = None
    question: str | None = None


class BriefFields(BaseModel):
    purpose: str = ""
    pages: str = ""
    features: str = ""
    deadline: str = ""
    content_responsibility: str = ""


class ReadinessScore(BaseModel):
    confirmed_count: int
    total: int = 5
    percentage: int


class AnalyzeResponse(BaseModel):
    items: list[RequirementItem]
    brief: BriefFields
    readiness: ReadinessScore
