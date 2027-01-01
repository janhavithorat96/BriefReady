import os
from unittest.mock import AsyncMock, patch

from fastapi.testclient import TestClient

from llm import LLMConfigError, LLMUpstreamError, _load_env_file, _parse_json_content
from main import app
from readiness import calculate_readiness, source_exists_in_message, verify_and_build_response
from schemas import RequirementItem

client = TestClient(app)


def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_empty_message_returns_400():
    response = client.post("/api/analyze", json={"message": "   \n  "})
    assert response.status_code == 400
    assert "paste a client message" in response.json()["detail"].lower()


def test_readiness_calculation_in_code():
    items = [
        RequirementItem(key="purpose", label="Purpose", status="confirmed", summary="Book orders", source_sentence="x"),
        RequirementItem(key="pages", label="Pages", status="confirmed", summary="Home, Menu", source_sentence="y"),
        RequirementItem(key="features", label="Features", status="unclear", summary="Ordering"),
        RequirementItem(key="deadline", label="Deadline", status="missing", summary=""),
        RequirementItem(key="content_responsibility", label="Content responsibility", status="confirmed", summary="Client sends photos", source_sentence="z"),
    ]
    score = calculate_readiness(items)
    assert score.confirmed_count == 3
    assert score.total == 5
    assert score.percentage == 60


def test_source_verification_downgrades_hallucinated_confirmed_item():
    message = "We need a website for our bakery in Pune. Pages needed: Home, Menu, and Contact."
    raw_items = [
        {
            "key": "purpose",
            "status": "confirmed",
            "summary": "Website for a bakery in Pune",
            "source_sentence": "We need a website for our bakery in Pune.",
        },
        {
            "key": "deadline",
            "status": "confirmed",
            "summary": "Launch by next Friday",
            "source_sentence": "Please launch it by next Friday.",  # Not in message!
        },
    ]

    result = verify_and_build_response(raw_items, message)
    by_key = {item.key: item for item in result.items}

    assert by_key["purpose"].status == "confirmed"
    assert by_key["deadline"].status == "unclear"
    assert by_key["deadline"].source_sentence is None
    assert by_key["deadline"].question is not None
    assert by_key["pages"].status == "missing"
    assert result.readiness.confirmed_count == 1
    assert result.readiness.percentage == 20
    assert result.brief.purpose == "Website for a bakery in Pune"
    assert result.brief.deadline == ""


def test_source_exists_ignores_extra_whitespace_and_case():
    message = "Need three pages:\nHome,   Menu, Contact."
    assert source_exists_in_message("need three pages: home, menu, contact.", message) is True
    assert source_exists_in_message("Need five pages", message) is False


def test_parse_json_content_handles_code_fences():
    raw = '```json\n{"items": [{"key": "purpose", "status": "missing"}]}\n```'
    parsed = _parse_json_content(raw)
    assert parsed["items"][0]["key"] == "purpose"


def test_load_env_file_reads_values_and_ignores_comments(tmp_path, monkeypatch):
    env_file = tmp_path / ".env"
    env_file.write_text(
        '# comment line\nTEST_BRIEF_KEY="abc123"\nTEST_BRIEF_MODEL=gpt-4o-mini\n',
        encoding="utf-8",
    )
    monkeypatch.delenv("TEST_BRIEF_KEY", raising=False)
    monkeypatch.delenv("TEST_BRIEF_MODEL", raising=False)

    _load_env_file(env_file)

    assert os.environ["TEST_BRIEF_KEY"] == "abc123"
    assert os.environ["TEST_BRIEF_MODEL"] == "gpt-4o-mini"


def test_analyze_success_with_mocked_llm():
    message = (
        "Hi, we run SpiceRoute Tiffins in Bengaluru and want a site so office workers can order lunch plans. "
        "Please include Home, Menu, and Contact pages."
    )
    mock_items = [
        {
            "key": "purpose",
            "status": "confirmed",
            "summary": "Let office workers order lunch plans",
            "source_sentence": "we run SpiceRoute Tiffins in Bengaluru and want a site so office workers can order lunch plans.",
        },
        {
            "key": "pages",
            "status": "confirmed",
            "summary": "Home, Menu, Contact",
            "source_sentence": "Please include Home, Menu, and Contact pages.",
        },
        {
            "key": "features",
            "status": "missing",
            "summary": "",
            "reason": "No specific features listed.",
            "question": "Should customers pay online or only submit an enquiry?",
        },
        {
            "key": "deadline",
            "status": "missing",
            "summary": "",
            "reason": "No deadline provided.",
            "question": "When would you like to launch?",
        },
        {
            "key": "content_responsibility",
            "status": "missing",
            "summary": "",
            "reason": "Content owner not mentioned.",
            "question": "Will you share the menu text and food photos?",
        },
    ]

    with patch("main.extract_requirements", new=AsyncMock(return_value=mock_items)):
        response = client.post("/api/analyze", json={"message": message})

    assert response.status_code == 200
    body = response.json()
    assert body["readiness"] == {"confirmed_count": 2, "total": 5, "percentage": 40}
    assert body["brief"]["pages"] == "Home, Menu, Contact"
    assert body["brief"]["deadline"] == ""


def test_analyze_missing_api_key_returns_503():
    with patch("main.extract_requirements", new=AsyncMock(side_effect=LLMConfigError("LLM API key is not configured."))):
        response = client.post("/api/analyze", json={"message": "Need a site."})
    assert response.status_code == 503
    assert "not configured" in response.json()["detail"].lower()


def test_analyze_upstream_error_returns_502():
    with patch("main.extract_requirements", new=AsyncMock(side_effect=LLMUpstreamError("The AI service timed out."))):
        response = client.post("/api/analyze", json={"message": "Need a site."})
    assert response.status_code == 502
    assert "timed out" in response.json()["detail"].lower()
