"""Optional Adaption custom scam classifier client."""

from __future__ import annotations

import logging
from typing import Any

import httpx

logger = logging.getLogger("scamshield.adaption")


def format_adaption_payload(text: str, url: str = "") -> dict[str, Any]:
    """Build the Adaption classifier request payload.

    Edit this single function to match your Adaption deployment schema if needed.
    """
    combined = f"{text}\n{url}".strip() if url else text
    return {"text": combined}


def score_with_adaption(
    text: str,
    url: str = "",
    endpoint: str = "",
    api_key: str = "",
    client: httpx.Client | None = None,
    timeout: float = 4.0,
) -> int | None:
    """Call the optional Adaption fine-tuned classifier and return score 0-100, or None."""
    if not endpoint or not api_key:
        return None

    payload = format_adaption_payload(text, url)
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    own_client = client is None
    http_client = client or httpx.Client(timeout=timeout)
    try:
        resp = http_client.post(endpoint, json=payload, headers=headers, timeout=timeout)
        if resp.status_code != 200:
            logger.warning("Adaption classifier returned HTTP %s", resp.status_code)
            return None
        data = resp.json()
        # Accept common classifier response keys: score (0-100) or scam_probability (0-1)
        if "score" in data and isinstance(data["score"], (int, float)):
            return max(0, min(100, round(float(data["score"]))))
        if "scam_probability" in data and isinstance(data["scam_probability"], (int, float)):
            return max(0, min(100, round(float(data["scam_probability"]) * 100)))
        if "probability" in data and isinstance(data["probability"], (int, float)):
            return max(0, min(100, round(float(data["probability"]) * 100)))
        logger.warning("Unexpected Adaption response shape: %s", list(data.keys()))
        return None
    except Exception as exc:  # noqa: BLE001 - optional layer must never break the app
        logger.warning("Adaption classifier failed: %s", exc)
        return None
    finally:
        if own_client:
            http_client.close()
