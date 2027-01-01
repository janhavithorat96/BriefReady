import json
import os
import re
from pathlib import Path
from typing import Any

import httpx

ENV_PATH = Path(__file__).resolve().parent / ".env"


def _load_env_file(path: Path) -> None:
    if not path.exists():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


_load_env_file(ENV_PATH)

SYSTEM_PROMPT = """You analyze a client's message (email or DM) and extract ONLY what is actually written.
Never invent, guess, or assume details that the client did not write.

Evaluate exactly these 5 keys:
1. "purpose" - the main business goal of the project
2. "pages" - specific pages or screens requested
3. "features" - specific features, tools, or user actions requested
4. "deadline" - target launch date or timeline
5. "content_responsibility" - who provides text, images, logos, or other content

For each key, assign exactly one status:
- "confirmed": clearly and specifically stated in the message. Provide a short factual "summary" and copy the EXACT verbatim "source_sentence" from the client message that proves it. Set "reason" and "question" to null.
- "unclear": mentioned vaguely, ambiguously, or with conflicting details (for example: two different dates, "maybe", "simple website", "ASAP", "some photos"). Set "source_sentence" to null, explain briefly in "reason", provide a short factual "summary" of what was vaguely mentioned, and write one polite, plain "question" to clarify it.
- "missing": not mentioned at all in the message. Set "summary" to "", "source_sentence" to null, explain briefly in "reason", and write one polite, plain "question" to ask the client.

Do not calculate any readiness score.
Respond with valid JSON ONLY in this exact structure:
{
  "items": [
    {
      "key": "purpose",
      "status": "confirmed" | "unclear" | "missing",
      "summary": "string",
      "source_sentence": "exact quote from message or null",
      "reason": "string or null",
      "question": "string or null"
    }
  ]
}"""


class LLMConfigError(Exception):
    """Raised when backend LLM credentials are missing or unconfigured."""


class LLMUpstreamError(Exception):
    """Raised when the LLM API call fails or returns invalid output."""


def _get_config() -> tuple[str, str, str]:
    api_key = os.getenv("LLM_API_KEY", "").strip()
    base_url = os.getenv("LLM_BASE_URL", "https://api.openai.com/v1").strip().rstrip("/")
    model = os.getenv("LLM_MODEL", "gpt-4o-mini").strip()

    if not api_key or api_key == "your_api_key_here":
        raise LLMConfigError(
            "LLM API key is not configured. Add LLM_API_KEY to backend/.env and restart the backend."
        )

    if not model:
        raise LLMConfigError("LLM_MODEL is empty in backend/.env.")

    return api_key, base_url, model


def _parse_json_content(content: str) -> dict[str, Any]:
    text = content.strip()
    fenced = re.match(r"^```(?:json)?\s*(.*?)\s*```$", text, flags=re.DOTALL | re.IGNORECASE)
    if fenced:
        text = fenced.group(1).strip()

    try:
        parsed = json.loads(text)
    except json.JSONDecodeError as exc:
        raise LLMUpstreamError("The AI service returned an unreadable response. Please try again.") from exc

    if not isinstance(parsed, dict) or not isinstance(parsed.get("items"), list):
        raise LLMUpstreamError("The AI service returned an unexpected format. Please try again.")

    return parsed


async def extract_requirements(message: str) -> list[dict[str, Any]]:
    api_key, base_url, model = _get_config()
    endpoint = f"{base_url}/chat/completions"

    payload = {
        "model": model,
        "temperature": 0,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Client message:\n{message}"},
        ],
    }

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(endpoint, headers=headers, json=payload)
    except httpx.TimeoutException as exc:
        raise LLMUpstreamError("The AI service timed out. Please try again in a moment.") from exc
    except httpx.RequestError as exc:
        raise LLMUpstreamError("Could not reach the AI service. Check your internet connection.") from exc

    if response.status_code in (401, 403):
        raise LLMUpstreamError(
            "The AI API key was rejected. Check LLM_API_KEY in backend/.env."
        )

    if response.status_code == 429:
        raise LLMUpstreamError(
            "The AI service rate limit was reached. Please wait a moment and retry."
        )

    if response.status_code >= 400:
        print(
            "Gemini API error:",
            response.status_code,
            response.text[:1000],
            flush=True
        )
        raise LLMUpstreamError(
            f"The AI service returned an error (HTTP {response.status_code})."
        )

    try:
        data = response.json()
        content = data["choices"][0]["message"]["content"]
    except (ValueError, KeyError, IndexError, TypeError) as exc:
        raise LLMUpstreamError("The AI service returned an incomplete response. Please try again.") from exc

    if not isinstance(content, str):
        raise LLMUpstreamError("The AI service returned an empty response. Please try again.")

    parsed = _parse_json_content(content)
    return parsed["items"]
