"""Gemini structured-output scam analyzer using the google-genai SDK."""

from __future__ import annotations

import logging
from typing import Any

from google import genai
from google.genai import types

from app.prompts import SYSTEM_INSTRUCTION, build_analysis_prompt
from app.rules import RuleResult
from app.schemas import GeminiAnalysisOutput, Language, RedFlag
from app.scoring import score_to_verdict

logger = logging.getLogger("scamshield.gemini")

_DEFAULT_ACTIONS: dict[Language, dict[str, list[str]]] = {
    "en": {
        "SCAM": [
            "Do not click any link, scan any QR code, or share OTP/PIN/passwords.",
            "Block and report the sender inside WhatsApp, SMS, or your email app.",
            "Verify directly via the official app or website typed manually.",
        ],
        "SUSPICIOUS": [
            "Pause and do not share OTPs, money, or personal documents yet.",
            "Verify independently through an official helpline or website.",
        ],
        "SAFE": [
            "No immediate scam indicators were found, though always verify unexpected payment requests.",
        ],
    },
    "hi": {
        "SCAM": [
            "किसी भी लिंक पर क्लिक न करें और OTP, PIN या पासवर्ड साझा न करें।",
            "भेजने वाले नंबर/खाते को तुरंत ब्लॉक और रिपोर्ट करें।",
            "आधिकारिक ऐप या वेबसाइट पर जाकर स्वयं जांच करें।",
        ],
        "SUSPICIOUS": [
            "फिलहाल कोई OTP, पैसा या व्यक्तिगत जानकारी साझा न करें।",
            "आधिकारिक ग्राहक सेवा नंबर से पुष्टि करें।",
        ],
        "SAFE": [
            "कोई स्पष्ट धोखाधड़ी के संकेत नहीं मिले, फिर भी अनजान लेन-देन से पहले जांच करें।",
        ],
    },
    "te": {
        "SCAM": [
            "ఏ లింక్‌పైనా క్లిక్ చేయవద్దు మరియు OTP, PIN లేదా పాస్‌వర్డ్‌లు షేర్ చేయవద్దు.",
            "పంపిన నంబర్ లేదా ఖాతాను వెంటనే బ్లాక్ చేసి రిపోర్ట్ చేయండి.",
            "అధికారిక యాప్ లేదా వెబ్‌సైట్‌ను నేరుగా ఓపెన్ చేసి నిర్ధారించుకోండి.",
        ],
        "SUSPICIOUS": [
            "ప్రస్తుతానికి డబ్బు, OTP లేదా వ్యక్తిగత వివరాలు ఇవ్వవద్దు.",
            "అధికారిక కస్టమర్ కేర్ ద్వారా నిర్ధారించుకోండి.",
        ],
        "SAFE": [
            "ప్రమాదకరమైన సంకేతాలు కనిపించలేదు, కానీ డబ్బు అభ్యర్థనలను ఎల్లప్పుడూ సరిచూసుకోండి.",
        ],
    },
}


def build_fallback_analysis(
    rule_result: RuleResult,
    language: Language,
    injection_flag: RedFlag | None = None,
    safe_browsing_hit: bool = False,
) -> GeminiAnalysisOutput:
    """Deterministic fallback when Gemini API key is missing or unavailable."""
    score = rule_result.rule_score
    if injection_flag is not None:
        score = min(100, score + 20)
    if safe_browsing_hit or (rule_result.has_otp_pin_request and rule_result.has_link):
        score = max(score, 80)

    verdict = score_to_verdict(score)
    flags = list(rule_result.flags)
    if injection_flag is not None:
        flags.insert(0, injection_flag)

    scam_type = "none"
    joined_titles = " ".join(f.title.lower() for f in flags)
    if "digital arrest" in joined_titles:
        scam_type = "impersonation"
    elif "job" in joined_titles:
        scam_type = "fake job/task scam"
    elif "lottery" in joined_titles or "prize" in joined_titles:
        scam_type = "lottery/prize"
    elif "lookalike" in joined_titles and "kyc" not in joined_titles:
        scam_type = "phishing login"
    elif "kyc" in joined_titles or "otp" in joined_titles or "qr" in joined_titles:
        scam_type = "UPI/KYC fraud"
    elif verdict != "SAFE":
        scam_type = "other"

    if verdict == "SCAM":
        summary = "High-risk scam patterns detected based on deterministic checks."
        explanation = (
            "This message contains strong scam indicators such as urgency, credential/OTP lures, "
            "or deceptive links. Treat it as fraudulent."
        )
    elif verdict == "SUSPICIOUS":
        summary = "Some suspicious indicators were found; verify before acting."
        explanation = (
            "Several caution signals appeared in the message or link. Confirm directly with the "
            "official organization before responding."
        )
    else:
        summary = "No scam patterns were detected in this message."
        explanation = "No known phishing links, urgent threats, or credential requests were found."

    return GeminiAnalysisOutput(
        risk_score=score,
        verdict=verdict,
        scam_type=scam_type,
        summary=summary,
        red_flags=flags,
        explanation=explanation,
        actions=_DEFAULT_ACTIONS[language][verdict],
        language=language,
    )


def analyze_with_gemini(
    *,
    api_key: str,
    model: str,
    text: str,
    url: str,
    language: Language,
    rule_result: RuleResult,
    url_reports: list[dict[str, Any]],
    injection_detected: bool,
    model_score: int | None,
    image_bytes: bytes | None = None,
    image_mime_type: str | None = None,
    fallback_model: str = "",
    timeout_sec: int = 25,
) -> tuple[GeminiAnalysisOutput | None, str]:
    """Call Gemini with structured JSON output. Returns (output, status_detail)."""
    if not api_key:
        return None, "GEMINI_API_KEY not configured; using rule-based fallback"

    prompt_text = build_analysis_prompt(
        text=text,
        url=url,
        language=language,
        rule_flags=[f.model_dump() for f in rule_result.flags],
        rule_score=rule_result.rule_score,
        url_reports=url_reports,
        injection_detected=injection_detected,
        model_score=model_score,
    )

    contents: list[Any] = [prompt_text]
    if image_bytes and image_mime_type:
        contents.append(types.Part.from_bytes(data=image_bytes, mime_type=image_mime_type))

    config = types.GenerateContentConfig(
        system_instruction=SYSTEM_INSTRUCTION,
        response_mime_type="application/json",
        response_schema=GeminiAnalysisOutput,
        temperature=0.1,
        automatic_function_calling=types.AutomaticFunctionCallingConfig(disable=True),
    )
    try:
        client = genai.Client(
            api_key=api_key,
            http_options=types.HttpOptions(timeout=timeout_sec * 1000),
        )
    except Exception as exc:  # noqa: BLE001
        logger.warning("Gemini client init failed: %s", exc)
        return None, "Gemini analysis unavailable; using rule-based fallback"

    # Try the primary model, then the fallback (e.g. on 503 high demand or timeout).
    models_to_try = [model] + ([fallback_model] if fallback_model and fallback_model != model else [])
    for candidate in models_to_try:
        try:
            response = client.models.generate_content(
                model=candidate,
                contents=contents,
                config=config,
            )
            if getattr(response, "text", None):
                parsed = GeminiAnalysisOutput.model_validate_json(response.text)
                return parsed, f"Analyzed with {candidate}"
            if getattr(response, "parsed", None):
                parsed = GeminiAnalysisOutput.model_validate(response.parsed)
                return parsed, f"Analyzed with {candidate}"
            logger.warning("Gemini model %s returned an empty response", candidate)
        except Exception as exc:  # noqa: BLE001
            logger.warning("Gemini model %s failed: %s", candidate, exc)
    return None, "Gemini analysis unavailable; using rule-based fallback"