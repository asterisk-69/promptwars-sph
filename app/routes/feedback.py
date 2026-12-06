"""User feedback endpoint for building Adaption Adaptive Data datasets."""

from __future__ import annotations

import json
import logging
from datetime import datetime, timezone
from pathlib import Path

from fastapi import APIRouter

from app.config import get_settings
from app.routes.analyze import get_recorded_analysis
from app.schemas import FeedbackRequest, FeedbackResponse

logger = logging.getLogger("scamshield.feedback")
router = APIRouter(prefix="/api", tags=["feedback"])


def _append_jsonl(filepath: Path, record: dict[str, str]) -> None:
    filepath.parent.mkdir(parents=True, exist_ok=True)
    with filepath.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(record, ensure_ascii=False) + "\n")


def _write_firestore(record: dict[str, str]) -> bool:
    try:
        from google.cloud import firestore  # type: ignore[import-not-found]

        db = firestore.Client()
        db.collection("scamshield_feedback").add(record)
        return True
    except Exception as exc:  # noqa: BLE001
        logger.warning("Firestore write failed, falling back to local JSONL: %s", exc)
        return False


@router.post("/feedback", response_model=FeedbackResponse)
def submit_feedback(payload: FeedbackRequest) -> FeedbackResponse:
    """Store user agreement/correction feedback for Adaption fine-tuning."""
    settings = get_settings()
    recorded_meta = get_recorded_analysis(payload.analysis_id) or {}

    record = {
        "analysis_id": payload.analysis_id,
        "text": recorded_meta.get("text", ""),
        "user_label": payload.user_label,
        "predicted_verdict": recorded_meta.get("predicted_verdict", "UNKNOWN"),
        "scam_type": recorded_meta.get("scam_type", "unknown"),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }

    wrote_firestore = False
    if settings.use_firestore:
        wrote_firestore = _write_firestore(record)

    if not wrote_firestore:
        _append_jsonl(Path(settings.feedback_file), record)

    return FeedbackResponse(status="recorded", recorded=True)
