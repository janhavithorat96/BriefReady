import re
from typing import Any

from schemas import (
    AnalyzeResponse,
    BriefFields,
    FIELD_LABELS,
    REQUIRED_KEYS,
    ReadinessScore,
    RequirementItem,
    RequirementKey,
)

DEFAULT_QUESTIONS: dict[RequirementKey, str] = {
    "purpose": "What is the main goal you want this website or project to achieve?",
    "pages": "Which exact pages or screens should be included?",
    "features": "Which specific features or actions should users be able to complete?",
    "deadline": "Do you have a target launch date or deadline in mind?",
    "content_responsibility": "Will you provide the text, images, and logo, or should we handle any of them?",
}

DEFAULT_MISSING_REASONS: dict[RequirementKey, str] = {
    "purpose": "The client did not state the main goal of the project.",
    "pages": "The client did not list the required pages or screens.",
    "features": "The client did not specify the required features.",
    "deadline": "The client did not mention a deadline or launch date.",
    "content_responsibility": "The client did not state who will provide text, images, or other content.",
}


def normalize_text(text: str) -> str:
    cleaned = text.strip().strip("\"'“”‘’")
    return re.sub(r"\s+", " ", cleaned).lower()


def source_exists_in_message(source_sentence: str | None, original_message: str) -> bool:
    if not source_sentence:
        return False
    source = normalize_text(source_sentence)
    return len(source) >= 3 and source in normalize_text(original_message)


def calculate_readiness(items: list[RequirementItem]) -> ReadinessScore:
    total = len(REQUIRED_KEYS)
    confirmed_count = sum(1 for item in items if item.status == "confirmed")
    return ReadinessScore(
        confirmed_count=confirmed_count,
        total=total,
        percentage=round((confirmed_count / total) * 100),
    )


def verify_and_build_response(raw_items: Any, original_message: str) -> AnalyzeResponse:
    by_key = {
        entry["key"]: entry
        for entry in (raw_items if isinstance(raw_items, list) else [])
        if isinstance(entry, dict) and entry.get("key") in REQUIRED_KEYS
    }

    items: list[RequirementItem] = []
    brief_data: dict[str, str] = {key: "" for key in REQUIRED_KEYS}

    for key in REQUIRED_KEYS:
        entry = by_key.get(key) or {}
        raw_status = entry.get("status")
        status = raw_status.strip().lower() if isinstance(raw_status, str) else "missing"
        if status not in ("confirmed", "unclear", "missing"):
            status = "missing"

        raw_summary = entry.get("summary")
        summary = raw_summary.strip() if isinstance(raw_summary, str) else ""

        raw_source = entry.get("source_sentence")
        source = raw_source.strip() if isinstance(raw_source, str) else ""

        raw_reason = entry.get("reason")
        reason = raw_reason.strip() if isinstance(raw_reason, str) else ""

        raw_question = entry.get("question")
        question = raw_question.strip() if isinstance(raw_question, str) else ""

        # Downgrade confirmed items if the quote cannot be found verbatim in the client message.
        if status == "confirmed":
            if source_exists_in_message(source, original_message) and summary:
                brief_data[key] = summary
                items.append(
                    RequirementItem(
                        key=key,
                        label=FIELD_LABELS[key],
                        status="confirmed",
                        summary=summary,
                        source_sentence=source,
                    )
                )
                continue
            status = "unclear"
            reason = reason or "Could not verify an exact matching sentence in the client message."

        if status == "missing":
            summary = ""
            reason = reason or DEFAULT_MISSING_REASONS[key]
        else:
            reason = reason or "This detail is vague or contains conflicting information."

        items.append(
            RequirementItem(
                key=key,
                label=FIELD_LABELS[key],
                status=status,
                summary=summary,
                reason=reason,
                question=question or DEFAULT_QUESTIONS[key],
            )
        )

    return AnalyzeResponse(
        items=items,
        brief=BriefFields(**brief_data),
        readiness=calculate_readiness(items),
    )
