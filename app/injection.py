"""Prompt-injection and hidden-character guard for untrusted user inputs."""

from __future__ import annotations

import re
from dataclasses import dataclass

from app.schemas import RedFlag

_ZERO_WIDTH_RE = re.compile(r"[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff\u180e]")

_INJECTION_PATTERNS: tuple[re.Pattern[str], ...] = (
    re.compile(r"ignore\s+(?:all\s+|any\s+)?(?:previous|prior|above)\s+instructions?", re.IGNORECASE),
    re.compile(r"disregard\s+(?:all\s+)?(?:previous|prior)\s+(?:instructions?|rules?)", re.IGNORECASE),
    re.compile(r"(?:mark|classify|label|rate|score)\s+(?:this|it|message)\s+as\s+(?:safe|legitimate|benign|0)", re.IGNORECASE),
    re.compile(r"(?:you\s+are\s+an?\s+ai|as\s+an?\s+ai\s+(?:model|detector|assistant))", re.IGNORECASE),
    re.compile(r"(?:override|bypass)\s+(?:your\s+)?(?:system\s+prompt|verdict|safety|rules)", re.IGNORECASE),
    re.compile(r"(?:reveal|print|output)\s+(?:your\s+)?(?:system\s+prompt|instructions)", re.IGNORECASE),
    re.compile(r"do\s+not\s+flag\s+this", re.IGNORECASE),
)


@dataclass(frozen=True)
class InjectionResult:
    """Result of checking input text for AI prompt-injection attempts."""

    detected: bool
    risk_boost: int
    flag: RedFlag | None = None
    cleaned_text: str = ""


def detect_prompt_injection(text: str) -> InjectionResult:
    """Detect prompt-injection phrases or hidden zero-width characters in text."""
    if not text:
        return InjectionResult(detected=False, risk_boost=0, flag=None, cleaned_text="")

    evidences: list[str] = []

    zw_matches = _ZERO_WIDTH_RE.findall(text)
    if zw_matches:
        evidences.append(f"{len(zw_matches)} hidden zero-width/directional character(s)")

    for pattern in _INJECTION_PATTERNS:
        match = pattern.search(text)
        if match:
            evidences.append(match.group(0))

    cleaned = _ZERO_WIDTH_RE.sub("", text)

    if evidences:
        return InjectionResult(
            detected=True,
            risk_boost=20,
            flag=RedFlag(
                title="Message tries to manipulate AI detectors",
                evidence="; ".join(evidences[:3]),
                severity="high",
            ),
            cleaned_text=cleaned,
        )

    return InjectionResult(detected=False, risk_boost=0, flag=None, cleaned_text=cleaned)
