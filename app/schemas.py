"""Pydantic request and response schemas for ScamShield AI."""

from typing import Literal
from pydantic import BaseModel, Field

Language = Literal["en", "te", "hi"]
Verdict = Literal["SAFE", "SUSPICIOUS", "SCAM"]
Severity = Literal["low", "medium", "high"]
StepStatus = Literal["ok", "warning", "danger", "skipped"]
UserActionTaken = Literal[
    "clicked",
    "shared_otp",
    "paid",
    "installed_app",
    "shared_info",
]


class RedFlag(BaseModel):
    """A single detected red flag with quoted or tool-derived evidence."""

    title: str
    evidence: str
    severity: Severity


class InvestigationStep(BaseModel):
    """Status of one step in the ScamShield investigation pipeline."""

    step: str
    status: StepStatus
    detail: str


class AnalyzeRequest(BaseModel):
    """JSON body schema for POST /api/analyze."""

    text: str = Field(default="", max_length=5000)
    url: str = Field(default="", max_length=2048)
    language: Language = "en"


class GeminiAnalysisOutput(BaseModel):
    """Structured JSON output returned by Gemini."""

    risk_score: int = Field(ge=0, le=100)
    verdict: Verdict
    scam_type: str
    summary: str
    red_flags: list[RedFlag] = Field(default_factory=list)
    explanation: str
    actions: list[str] = Field(default_factory=list)
    language: Language = "en"


class AnalyzeResponse(BaseModel):
    """Full response returned by POST /api/analyze."""

    analysis_id: str
    risk_score: int = Field(ge=0, le=100)
    verdict: Verdict
    scam_type: str
    summary: str
    red_flags: list[RedFlag] = Field(default_factory=list)
    explanation: str
    actions: list[str] = Field(default_factory=list)
    investigation_steps: list[InvestigationStep] = Field(default_factory=list)
    language: Language = "en"


class RecoveryRequest(BaseModel):
    """Request schema for POST /api/recovery."""

    analysis: AnalyzeResponse
    actions_taken: list[UserActionTaken] = Field(default_factory=list)
    amount: str = Field(default="", max_length=100)
    details: str = Field(default="", max_length=1000)
    language: Language | None = None


class RecoveryResponse(BaseModel):
    """Recovery checklist and cybercrime complaint draft."""

    urgency_note: str
    checklist: list[str]
    complaint_draft: str
    helplines: list[str]
    language: Language


class FamilyWarningRequest(BaseModel):
    """Request schema for POST /api/family-warning."""

    scam_type: str = Field(max_length=120)
    summary: str = Field(max_length=500)
    red_flags: list[RedFlag] = Field(default_factory=list)
    language: Language = "en"


class FamilyWarningResponse(BaseModel):
    """WhatsApp-ready family warning response."""

    warning_text: str
    whatsapp_url: str
    language: Language


class TrainerSegment(BaseModel):
    """Clickable segment in a Spot-the-Scam trainer message."""

    id: str
    text: str


class TrainerSpan(BaseModel):
    """Ground-truth red-flag span in a trainer challenge."""

    id: str
    text: str
    reason: str
    severity: Severity = "high"


class TrainerChallengeResponse(BaseModel):
    """Response schema for GET /api/trainer."""

    challenge_id: str
    channel: str
    message: str
    is_scam: bool
    scam_type: str
    segments: list[TrainerSegment]
    language: Language = "en"


class TrainerCheckRequest(BaseModel):
    """Request schema for POST /api/trainer/check."""

    challenge_id: str = Field(max_length=100)
    selected_segment_ids: list[str] = Field(default_factory=list)
    user_verdict: Literal["scam", "safe"] = "scam"


class TrainerCheckResponse(BaseModel):
    """Evaluation response for POST /api/trainer/check."""

    score: int = Field(ge=0, le=100)
    correct_verdict: bool
    found_flags: list[TrainerSpan]
    missed_flags: list[TrainerSpan]
    false_positives: list[str]
    explanation: str


class FeedbackRequest(BaseModel):
    """Request schema for POST /api/feedback."""

    analysis_id: str = Field(max_length=100)
    user_label: Literal["scam", "not_scam"]


class FeedbackResponse(BaseModel):
    """Response schema for POST /api/feedback."""

    status: str
    recorded: bool
