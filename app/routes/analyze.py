"""Investigator Agent route: POST /api/analyze."""

from __future__ import annotations

import logging
import uuid
from collections import OrderedDict
from dataclasses import asdict
from typing import Any

from fastapi import APIRouter, HTTPException, Request
from pydantic import ValidationError

from app.adaption_client import score_with_adaption
from app.config import get_settings
from app.gemini import analyze_with_gemini, build_fallback_analysis
from app.injection import detect_prompt_injection
from app.rules import evaluate_rules, sanitize_text, sanitize_url
from app.schemas import (
    AnalyzeRequest,
    AnalyzeResponse,
    InvestigationStep,
    Language,
    RedFlag,
)
from app.scoring import fuse_scores
from app.url_intel import inspect_urls

logger = logging.getLogger("scamshield.analyze")
router = APIRouter(prefix="/api", tags=["analyze"])

# Bounded in-memory lookup so /api/feedback can associate analysis_id with text & verdict
_RECENT_ANALYSES: OrderedDict[str, dict[str, str]] = OrderedDict()
_MAX_RECENT = 500


def get_recorded_analysis(analysis_id: str) -> dict[str, str] | None:
    """Return stored metadata for a recent analysis ID, if present."""
    return _RECENT_ANALYSES.get(analysis_id)


def _record_analysis(analysis_id: str, text: str, url: str, verdict: str, scam_type: str) -> None:
    combined = f"{text}\n{url}".strip()
    _RECENT_ANALYSES[analysis_id] = {
        "text": combined,
        "predicted_verdict": verdict,
        "scam_type": scam_type,
    }
    while len(_RECENT_ANALYSES) > _MAX_RECENT:
        _RECENT_ANALYSES.popitem(last=False)


def _validate_image(raw: bytes, content_type: str | None, max_bytes: int) -> str:
    if len(raw) == 0:
        raise HTTPException(status_code=400, detail="Uploaded image file is empty.")
    if len(raw) > max_bytes:
        raise HTTPException(status_code=413, detail="Image exceeds the 4 MB size limit.")

    ct = (content_type or "").lower().split(";")[0].strip()
    if ct == "image/jpg":
        ct = "image/jpeg"

    if ct == "image/png" and raw.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if ct == "image/jpeg" and raw.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if ct == "image/webp" and len(raw) >= 12 and raw[:4] == b"RIFF" and raw[8:12] == b"WEBP":
        return "image/webp"

    raise HTTPException(
        status_code=400,
        detail="Unsupported image format. Only valid PNG, JPG, or WEBP files up to 4 MB are allowed.",
    )


async def _parse_analyze_input(
    request: Request, max_text_chars: int, max_url_chars: int, max_image_bytes: int
) -> tuple[str, str, Language, bytes | None, str | None]:
    content_type = (request.headers.get("content-type") or "").lower()
    image_bytes: bytes | None = None
    image_mime: str | None = None

    if "multipart/form-data" in content_type:
        form = await request.form()
        raw_text = str(form.get("text") or "")
        raw_url = str(form.get("url") or "")
        raw_lang = str(form.get("language") or "en")
        upload = form.get("image")
        if upload is not None and hasattr(upload, "read"):
            filename = getattr(upload, "filename", "") or ""
            raw_bytes = await upload.read()
            if filename or len(raw_bytes) > 0:
                image_mime = _validate_image(
                    raw_bytes, getattr(upload, "content_type", None), max_image_bytes
                )
                image_bytes = raw_bytes
    else:
        try:
            body = await request.json()
        except Exception as exc:  # noqa: BLE001
            raise HTTPException(status_code=400, detail="Invalid JSON request body.") from exc
        if not isinstance(body, dict):
            raise HTTPException(status_code=400, detail="Request body must be a JSON object.")
        try:
            parsed = AnalyzeRequest.model_validate(body)
        except ValidationError as exc:
            raise HTTPException(
                status_code=422,
                detail="Invalid input fields. Check text/URL length and language (en, te, hi).",
            ) from exc
        raw_text = parsed.text
        raw_url = parsed.url
        raw_lang = parsed.language

    if raw_lang not in ("en", "te", "hi"):
        raise HTTPException(status_code=422, detail="language must be one of: en, te, hi.")

    clean_text = sanitize_text(raw_text, max_chars=max_text_chars)
    clean_url = sanitize_url(raw_url, max_chars=max_url_chars)

    if not clean_text and not clean_url and not image_bytes:
        raise HTTPException(
            status_code=400,
            detail="Please provide a suspicious message, URL, or screenshot to analyze.",
        )

    return clean_text, clean_url, raw_lang, image_bytes, image_mime  # type: ignore[return-value]


def _merge_red_flags(primary: list[RedFlag], extra: list[RedFlag]) -> list[RedFlag]:
    merged: list[RedFlag] = list(primary)
    seen = {(f.title.lower(), f.evidence.lower()) for f in merged}
    for flag in extra:
        key = (flag.title.lower(), flag.evidence.lower())
        if key not in seen:
            merged.append(flag)
            seen.add(key)
    return merged


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_endpoint(request: Request) -> AnalyzeResponse:
    """Run the 8-step Investigator Agent pipeline on message text, URL, and/or screenshot."""
    settings = get_settings()
    steps: list[InvestigationStep] = []

    # Step 1: Input sanitize
    text, url, language, image_bytes, image_mime = await _parse_analyze_input(
        request,
        max_text_chars=settings.max_text_chars,
        max_url_chars=settings.max_url_chars,
        max_image_bytes=settings.max_image_bytes,
    )
    input_parts = []
    if text:
        input_parts.append(f"{len(text)} chars")
    if url:
        input_parts.append("1 URL")
    if image_bytes:
        input_parts.append(f"image ({len(image_bytes) // 1024 or 1} KB)")
    steps.append(
        InvestigationStep(
            step="Input sanitization",
            status="ok",
            detail=f"Validated {', '.join(input_parts)}",
        )
    )

    # Step 2: Prompt-injection guard (run on text before downstream use)
    injection = detect_prompt_injection(text)
    if injection.detected:
        steps.append(
            InvestigationStep(
                step="Prompt-injection guard",
                status="danger",
                detail="Adversarial AI manipulation attempt detected (+20 risk)",
            )
        )
    else:
        steps.append(
            InvestigationStep(
                step="Prompt-injection guard",
                status="ok",
                detail="No AI-manipulation patterns detected",
            )
        )

    # Step 3: Deterministic rule engine
    has_text_or_url = bool(injection.cleaned_text or url)
    rule_result = evaluate_rules(injection.cleaned_text, url)
    if not has_text_or_url:
        steps.append(
            InvestigationStep(
                step="Deterministic rule engine",
                status="skipped",
                detail="Image-only input; delegated to Gemini vision analysis",
            )
        )
    else:
        if rule_result.rule_score >= 60 or rule_result.has_lookalike:
            rule_status = "danger"
        elif rule_result.rule_score > 0:
            rule_status = "warning"
        else:
            rule_status = "ok"
        steps.append(
            InvestigationStep(
                step="Deterministic rule engine",
                status=rule_status,
                detail=f"Rule score {rule_result.rule_score}/100 ({len(rule_result.flags)} flag(s))",
            )
        )

    # Step 4: URL intelligence
    url_reports_dicts: list[dict[str, Any]] = []
    safe_browsing_hit = False
    extra_flags: list[RedFlag] = []
    if injection.flag is not None:
        extra_flags.append(injection.flag)

    if rule_result.extracted_urls:
        reports = inspect_urls(
            rule_result.extracted_urls,
            safe_browsing_api_key=settings.safe_browsing_api_key,
        )
        url_reports_dicts = [asdict(r) for r in reports]
        safe_browsing_hit = any(r.safe_browsing_hit for r in reports)
        for rep in reports:
            if rep.safe_browsing_hit:
                extra_flags.append(
                    RedFlag(
                        title="Flagged by Google Safe Browsing",
                        evidence=f"{rep.final_url} ({', '.join(rep.threat_types)})",
                        severity="high",
                    )
                )
            elif rep.status == "blocked":
                extra_flags.append(
                    RedFlag(
                        title="Link points to private or local network address",
                        evidence=rep.original_url,
                        severity="high",
                    )
                )
        if safe_browsing_hit or any(r.status == "blocked" for r in reports):
            url_status = "danger"
            url_detail = "Malicious or unsafe URL target detected"
        elif any(r.status == "redirected" for r in reports):
            url_status = "warning"
            url_detail = f"Checked {len(reports)} URL(s); redirect chain recorded"
        elif any(r.status == "ok" for r in reports):
            url_status = "ok"
            url_detail = f"Inspected {len(reports)} URL(s)"
        else:
            url_status = "warning"
            url_detail = "URL reachability unknown (network restricted or unreachable)"
        steps.append(InvestigationStep(step="URL intelligence", status=url_status, detail=url_detail))
    else:
        steps.append(
            InvestigationStep(
                step="URL intelligence",
                status="skipped",
                detail="No URLs found in input",
            )
        )

    # Step 5: Optional Adaption classifier
    model_score: int | None = None
    if settings.adaption_model_endpoint and settings.adaption_api_key:
        model_score = score_with_adaption(
            injection.cleaned_text,
            url,
            endpoint=settings.adaption_model_endpoint,
            api_key=settings.adaption_api_key,
        )
        if model_score is not None:
            m_status = "danger" if model_score >= 70 else ("warning" if model_score >= 31 else "ok")
            steps.append(
                InvestigationStep(
                    step="Adaption scam classifier",
                    status=m_status,
                    detail=f"Classifier score {model_score}/100",
                )
            )
        else:
            steps.append(
                InvestigationStep(
                    step="Adaption scam classifier",
                    status="skipped",
                    detail="Classifier request failed; renormalized weights",
                )
            )
    else:
        steps.append(
            InvestigationStep(
                step="Adaption scam classifier",
                status="skipped",
                detail="Not configured (optional)",
            )
        )

    # Step 6: Gemini reasoning
    gemini_output, gemini_detail = analyze_with_gemini(
        api_key=settings.gemini_api_key,
        model=settings.gemini_model,
        text=injection.cleaned_text,
        url=url,
        language=language,
        rule_result=rule_result,
        url_reports=url_reports_dicts,
        injection_detected=injection.detected,
        model_score=model_score,
        image_bytes=image_bytes,
        image_mime_type=image_mime,
        fallback_model=settings.gemini_fallback_model,
        timeout_sec=settings.gemini_timeout_sec,
    )
    if gemini_output is not None:
        g_status = (
            "danger"
            if gemini_output.risk_score >= 70
            else ("warning" if gemini_output.risk_score >= 31 else "ok")
        )
        steps.append(InvestigationStep(step="Gemini AI analyst", status=g_status, detail=gemini_detail))
        gemini_score: int | None = gemini_output.risk_score
        base_analysis = gemini_output
    else:
        steps.append(InvestigationStep(step="Gemini AI analyst", status="warning", detail=gemini_detail))
        gemini_score = None
        base_analysis = build_fallback_analysis(
            rule_result,
            language=language,
            injection_flag=injection.flag,
            safe_browsing_hit=safe_browsing_hit,
        )

    # Step 7: Score fusion & hard rules
    final_score, final_verdict = fuse_scores(
        gemini_score=gemini_score,
        rule_score=rule_result.rule_score if has_text_or_url else None,
        model_score=model_score,
        injection_boost=injection.risk_boost,
        safe_browsing_hit=safe_browsing_hit,
        has_otp_pin_and_link=(rule_result.has_otp_pin_request and rule_result.has_link),
    )

    merged_flags = _merge_red_flags(base_analysis.red_flags, extra_flags + rule_result.flags)
    if final_verdict == "SCAM":
        fusion_status = "danger"
    elif final_verdict == "SUSPICIOUS":
        fusion_status = "warning"
    else:
        fusion_status = "ok"
    steps.append(
        InvestigationStep(
            step="Score fusion & hard rules",
            status=fusion_status,
            detail=f"Final risk {final_score}/100 → {final_verdict}",
        )
    )

    analysis_id = str(uuid.uuid4())
    _record_analysis(analysis_id, text, url, final_verdict, base_analysis.scam_type)

    return AnalyzeResponse(
        analysis_id=analysis_id,
        risk_score=final_score,
        verdict=final_verdict,
        scam_type=base_analysis.scam_type,
        summary=base_analysis.summary,
        red_flags=merged_flags,
        explanation=base_analysis.explanation,
        actions=base_analysis.actions,
        investigation_steps=steps,
        language=language,
    )