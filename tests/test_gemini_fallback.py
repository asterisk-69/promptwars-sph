"""Gemini resilience and Safe Browsing key-handling tests."""

from unittest.mock import MagicMock, patch

import httpx

from app.gemini import analyze_with_gemini
from app.rules import evaluate_rules
from app.url_intel import check_safe_browsing

_VALID_JSON = (
    '{"risk_score": 90, "verdict": "SCAM", "scam_type": "UPI/KYC fraud", "summary": "s",'
    ' "red_flags": [], "explanation": "e", "actions": [], "language": "en"}'
)


def _call(**kwargs):
    return analyze_with_gemini(
        api_key="k",
        model="primary-model",
        text="Your KYC expired",
        url="",
        language="en",
        rule_result=evaluate_rules("Your KYC expired", ""),
        url_reports=[],
        injection_detected=False,
        model_score=None,
        **kwargs,
    )


def test_gemini_falls_back_to_second_model_on_error():
    ok = MagicMock(text=_VALID_JSON)
    client = MagicMock()
    client.models.generate_content.side_effect = [RuntimeError("503 UNAVAILABLE"), ok]
    with patch("app.gemini.genai.Client", return_value=client):
        out, detail = _call(fallback_model="backup-model")
    assert out is not None and out.verdict == "SCAM"
    assert detail == "Analyzed with backup-model"
    assert client.models.generate_content.call_count == 2


def test_gemini_returns_none_when_all_models_fail():
    client = MagicMock()
    client.models.generate_content.side_effect = RuntimeError("503 UNAVAILABLE")
    with patch("app.gemini.genai.Client", return_value=client):
        out, detail = _call(fallback_model="backup-model")
    assert out is None
    assert "fallback" in detail


def test_safe_browsing_key_sent_in_header_not_url():
    seen = {}

    def handler(request: httpx.Request) -> httpx.Response:
        seen["url"] = str(request.url)
        seen["key"] = request.headers.get("x-goog-api-key")
        return httpx.Response(200, json={})

    with httpx.Client(transport=httpx.MockTransport(handler)) as c:
        check_safe_browsing(["https://evil.xyz"], api_key="secret-key", client=c)
    assert "secret-key" not in seen["url"]
    assert seen["key"] == "secret-key"