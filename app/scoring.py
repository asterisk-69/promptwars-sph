"""Risk-score fusion and verdict classification."""

from __future__ import annotations

from app.schemas import Verdict


def score_to_verdict(score: int) -> Verdict:
    """Map integer risk score 0-100 to SAFE, SUSPICIOUS, or SCAM."""
    if score <= 30:
        return "SAFE"
    if score <= 69:
        return "SUSPICIOUS"
    return "SCAM"


def fuse_scores(
    gemini_score: int | None,
    rule_score: int | None,
    model_score: int | None = None,
    *,
    injection_boost: int = 0,
    safe_browsing_hit: bool = False,
    has_otp_pin_and_link: bool = False,
) -> tuple[int, Verdict]:
    """Combine Gemini, rule-engine, and optional Adaption scores with hard safety floors.

    Base weights: 0.5 * gemini + 0.3 * rule + 0.2 * model.
    Weights are renormalized over whichever scorers are available.
    A Gemini score of 85+ guarantees at least 70 (SCAM band).
    """
    weighted_terms: list[tuple[float, int]] = []
    if gemini_score is not None:
        weighted_terms.append((0.5, max(0, min(100, gemini_score))))
    if rule_score is not None:
        weighted_terms.append((0.3, max(0, min(100, rule_score))))
    if model_score is not None:
        weighted_terms.append((0.2, max(0, min(100, model_score))))

    total_weight = sum(w for w, _ in weighted_terms)
    fused = sum(w * s for w, s in weighted_terms) / total_weight if total_weight > 0 else 0.0

    score = round(fused) + max(0, injection_boost)

    # Hard safety overrides
    if safe_browsing_hit or has_otp_pin_and_link:
        score = max(score, 80)
    # A highly confident Gemini SCAM call should not be diluted below the SCAM band
    # just because the rule engine found few keyword matches.
    if gemini_score is not None and gemini_score >= 85:
        score = max(score, 70)

    final_score = max(0, min(100, score))
    return final_score, score_to_verdict(final_score)