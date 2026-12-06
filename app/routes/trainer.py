"""Spot-the-Scam interactive trainer endpoints."""

from __future__ import annotations

import random
import uuid
from collections import OrderedDict
from dataclasses import dataclass

from fastapi import APIRouter, HTTPException, Query

from app.schemas import (
    Language,
    TrainerChallengeResponse,
    TrainerCheckRequest,
    TrainerCheckResponse,
    TrainerSegment,
    TrainerSpan,
)

router = APIRouter(prefix="/api", tags=["trainer"])


@dataclass(frozen=True)
class _ChallengeTemplate:
    template_id: str
    channel: str
    is_scam: bool
    scam_type: str
    language: Language
    segments: tuple[tuple[str, str], ...]  # (id, text)
    red_flags: dict[str, tuple[str, str]]  # seg_id -> (reason, severity)


_CHALLENGES: tuple[_ChallengeTemplate, ...] = (
    _ChallengeTemplate(
        template_id="kyc-sbi-1",
        channel="SMS",
        is_scam=True,
        scam_type="UPI/KYC fraud",
        language="en",
        segments=(
            ("s1", "Dear SBI Customer, "),
            ("s2", "your YONO account KYC has expired today. "),
            ("s3", "Account will be blocked within 2 hours "),
            ("s4", "if not updated. "),
            ("s5", "Click here immediately: "),
            ("s6", "http://sbi-kyc-verify.xyz/login "),
            ("s7", "and enter your MPIN & OTP."),
        ),
        red_flags={
            "s3": ("Artificial 2-hour urgency threat to panic you into acting without checking.", "high"),
            "s6": ("Lookalike '.xyz' domain impersonating SBI (official SBI uses sbi.co.in / onlinesbi.sbi).", "high"),
            "s7": ("Banks never ask for MPIN or OTP via links or SMS.", "high"),
        },
    ),
    _ChallengeTemplate(
        template_id="job-telegram-2",
        channel="WhatsApp",
        is_scam=True,
        scam_type="fake job/task scam",
        language="en",
        segments=(
            ("s1", "Hello! We are hiring for Amazon product review tasks. "),
            ("s2", "Work from home 15 mins daily "),
            ("s3", "and earn Rs. 3,500 - 8,000 per day! "),
            ("s4", "No experience needed. "),
            ("s5", "Pay a refundable Rs. 500 registration fee "),
            ("s6", "to unlock your first prepaid task on Telegram."),
        ),
        red_flags={
            "s3": ("Unrealistic guaranteed daily income for simple clicking/reviewing tasks.", "high"),
            "s5": ("Legitimate employers never ask candidates to pay a registration or security fee.", "high"),
            "s6": ("Moving victims to Telegram for 'prepaid tasks' is the hallmark of task scams.", "medium"),
        },
    ),
    _ChallengeTemplate(
        template_id="arrest-courier-3",
        channel="WhatsApp",
        is_scam=True,
        scam_type="impersonation",
        language="en",
        segments=(
            ("s1", "URGENT NOTICE from Mumbai Cyber Crime & Customs: "),
            ("s2", "A parcel in your Aadhaar name with illegal drugs was seized. "),
            ("s3", "You are placed under Digital Arrest. "),
            ("s4", "Do not disconnect the Skype video call "),
            ("s5", "and transfer Rs. 45,000 for RBI verification "),
            ("s6", "or an arrest warrant will be issued."),
        ),
        red_flags={
            "s3": ("'Digital arrest' does not exist in Indian law — police never detain people over video calls.", "high"),
            "s4": ("Isolating the victim on a live call prevents them from verifying with family.", "medium"),
            "s5": ("Authorities never ask you to transfer money for 'RBI verification' to clear a case.", "high"),
        },
    ),
    _ChallengeTemplate(
        template_id="delivery-post-4",
        channel="SMS",
        is_scam=True,
        scam_type="delivery scam",
        language="en",
        segments=(
            ("s1", "IndiaPost: "),
            ("s2", "Your parcel IN928374 cannot be delivered due to incomplete address. "),
            ("s3", "Update address within 12 hours at "),
            ("s4", "https://indiapost-track.top/re-deliver "),
            ("s5", "and pay Rs. 25 re-dispatch charge via card."),
        ),
        red_flags={
            "s3": ("Short 12-hour deadline pressures you into clicking fast.", "medium"),
            "s4": ("Fake '.top' domain pretending to be India Post (official domain is indiapost.gov.in).", "high"),
            "s5": ("Small Rs. 25 card fee is a trick to steal full card details and OTP.", "high"),
        },
    ),
    _ChallengeTemplate(
        template_id="power-bill-5",
        channel="SMS",
        is_scam=True,
        scam_type="impersonation",
        language="en",
        segments=(
            ("s1", "Dear Consumer, "),
            ("s2", "your electricity power will be disconnected tonight at 9:30 PM "),
            ("s3", "because last month bill was not updated. "),
            ("s4", "Immediately call our officer on 9876500000 "),
            ("s5", "and install QuickSupport app to verify."),
        ),
        red_flags={
            "s2": ("Threat of immediate same-night disconnection to create panic.", "high"),
            "s4": ("Official electricity boards never ask you to call a random personal mobile number.", "medium"),
            "s5": ("Asking to install remote screen-sharing apps (QuickSupport/AnyDesk) lets scammers steal banking OTPs.", "high"),
        },
    ),
    _ChallengeTemplate(
        template_id="safe-bank-6",
        channel="SMS",
        is_scam=False,
        scam_type="none",
        language="en",
        segments=(
            ("s1", "Alert: Rs. 450.00 debited from A/c XX4821 "),
            ("s2", "via UPI Ref 432910482910 on 06-Dec-26. "),
            ("s3", "If not done by you, call 1800-11-2211 "),
            ("s4", "or report via your official bank app."),
        ),
        red_flags={},
    ),
    _ChallengeTemplate(
        template_id="safe-meeting-7",
        channel="WhatsApp",
        is_scam=False,
        scam_type="none",
        language="en",
        segments=(
            ("s1", "Hi team, "),
            ("s2", "our project review meeting is moved to 4:00 PM today "),
            ("s3", "in Room 3B. "),
            ("s4", "Please bring your laptop."),
        ),
        red_flags={},
    ),
)

_TEMPLATE_BY_ID: dict[str, _ChallengeTemplate] = {c.template_id: c for c in _CHALLENGES}
_CHALLENGE_CACHE: OrderedDict[str, _ChallengeTemplate] = OrderedDict()


def _pick_template(template_id: str | None = None) -> _ChallengeTemplate:
    if template_id and template_id in _TEMPLATE_BY_ID:
        return _TEMPLATE_BY_ID[template_id]
    return random.choice(_CHALLENGES)


@router.get("/trainer", response_model=TrainerChallengeResponse)
def get_trainer_challenge(
    lang: Language = Query(default="en"),
    template_id: str | None = Query(default=None),
) -> TrainerChallengeResponse:
    """Return a Spot-the-Scam challenge split into selectable message segments."""
    tmpl = _pick_template(template_id)
    challenge_id = f"{tmpl.template_id}:{uuid.uuid4().hex[:8]}"
    _CHALLENGE_CACHE[challenge_id] = tmpl
    while len(_CHALLENGE_CACHE) > 500:
        _CHALLENGE_CACHE.popitem(last=False)

    segments = [TrainerSegment(id=seg_id, text=seg_text) for seg_id, seg_text in tmpl.segments]
    full_message = "".join(seg_text for _, seg_text in tmpl.segments)

    return TrainerChallengeResponse(
        challenge_id=challenge_id,
        channel=tmpl.channel,
        message=full_message,
        is_scam=tmpl.is_scam,
        scam_type=tmpl.scam_type,
        segments=segments,
        language=lang,
    )


@router.post("/trainer/check", response_model=TrainerCheckResponse)
def check_trainer_answer(payload: TrainerCheckRequest) -> TrainerCheckResponse:
    """Score the user's selected red-flag segments and verdict against ground truth."""
    tmpl = _CHALLENGE_CACHE.get(payload.challenge_id)
    if tmpl is None:
        base_id = payload.challenge_id.split(":", 1)[0]
        tmpl = _TEMPLATE_BY_ID.get(base_id)
    if tmpl is None:
        raise HTTPException(status_code=404, detail="Trainer challenge not found or expired.")

    seg_map = dict(tmpl.segments)
    selected = set(payload.selected_segment_ids)
    expected_verdict = "scam" if tmpl.is_scam else "safe"
    correct_verdict = payload.user_verdict == expected_verdict

    found_flags: list[TrainerSpan] = []
    missed_flags: list[TrainerSpan] = []
    for seg_id, (reason, severity) in tmpl.red_flags.items():
        span = TrainerSpan(
            id=seg_id,
            text=seg_map.get(seg_id, "").strip(),
            reason=reason,
            severity=severity,  # type: ignore[arg-type]
        )
        if seg_id in selected:
            found_flags.append(span)
        else:
            missed_flags.append(span)

    false_positives = [
        seg_map[sid].strip()
        for sid in payload.selected_segment_ids
        if sid in seg_map and sid not in tmpl.red_flags
    ]

    if tmpl.is_scam:
        total_flags = max(1, len(tmpl.red_flags))
        flag_points = round(70 * (len(found_flags) / total_flags))
        verdict_points = 30 if correct_verdict else 0
        penalty = 10 * len(false_positives)
        score = max(0, min(100, verdict_points + flag_points - penalty))
        explanation = (
            f"This is a {tmpl.scam_type} message. You spotted {len(found_flags)} of "
            f"{len(tmpl.red_flags)} red flags."
        )
    else:
        if correct_verdict and not false_positives:
            score = 100
            explanation = "Great job! This is a legitimate message with no scam links or OTP/payment lures."
        elif correct_verdict:
            score = max(40, 100 - 20 * len(false_positives))
            explanation = "Correctly marked as safe, though some harmless phrases were flagged."
        else:
            score = 20
            explanation = "This message is actually legitimate: notice there is no external link, payment demand, or OTP request."

    return TrainerCheckResponse(
        score=score,
        correct_verdict=correct_verdict,
        found_flags=found_flags,
        missed_flags=missed_flags,
        false_positives=false_positives,
        explanation=explanation,
    )
