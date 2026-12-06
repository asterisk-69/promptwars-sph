"""Recovery checklist, complaint draft, and WhatsApp family-warning routes."""

from __future__ import annotations

from urllib.parse import quote

from fastapi import APIRouter

from app.schemas import (
    FamilyWarningRequest,
    FamilyWarningResponse,
    Language,
    RecoveryRequest,
    RecoveryResponse,
)

router = APIRouter(prefix="/api", tags=["recovery"])

_HELPLINES = [
    "National Cyber Crime Helpline: 1930 (24x7)",
    "National Cyber Crime Portal: https://cybercrime.gov.in",
    "Chakshu (Report Scam SMS/Calls): https://sancharsaathi.gov.in/sfc",
]

_URGENCY_NOTES: dict[Language, str] = {
    "en": "Act within the first 1-2 hours (the Golden Hour): calling 1930 immediately helps banks freeze stolen funds before withdrawal.",
    "hi": "पहले 1-2 घंटे (गोल्डन आवर) में तुरंत कार्रवाई करें: 1930 पर कॉल करने से बैंक धोखाधड़ी की राशि को फ्रीज कर सकते हैं।",
    "te": "మొదటి 1-2 గంటల్లో (గోల్డెన్ అవర్) వెంటనే చర్య తీసుకోండి: 1930 కు కాల్ చేయడం వల్ల బ్యాంకులు డబ్బును ఫ్రీజ్ చేయగలవు.",
}


def _build_recovery_checklist(actions_taken: list[str], language: Language) -> list[str]:
    steps: list[str] = []
    if language == "hi":
        if "paid" in actions_taken or "shared_otp" in actions_taken:
            steps.append("तुरंत 1930 पर कॉल करें और बैंक/UPI ऐप के माध्यम से खाता या कार्ड ब्लॉक करें।")
            steps.append("https://cybercrime.gov.in पर 'Financial Fraud' शिकायत दर्ज करें और ट्रांजेक्शन ID (UTR) सेव रखें।")
        if "installed_app" in actions_taken:
            steps.append("तुरंत मोबाइल डेटा/Wi-Fi बंद करें और संदिग्ध APK या रिमोट ऐप (AnyDesk/TeamViewer) अनइंस्टॉल करें।")
        if "clicked" in actions_taken or "shared_info" in actions_taken:
            steps.append("किसी दूसरे सुरक्षित डिवाइस से अपने ईमेल, बैंकिंग और UPI पासवर्ड/PIN तुरंत बदलें।")
        steps.append("SMS, WhatsApp चैट, कॉल लॉग और पेमेंट स्क्रीनशॉट के सबूत सुरक्षित रखें।")
        if not steps:
            steps.append("संदिग्ध नंबर को ब्लॉक करें और पासवर्ड अपडेट रखें।")
        return steps

    if language == "te":
        if "paid" in actions_taken or "shared_otp" in actions_taken:
            steps.append("వెంటనే 1930 కు కాల్ చేసి మీ బ్యాంక్ కార్డు, UPI లేదా ఖాతాను బ్లాక్ చేయండి.")
            steps.append("https://cybercrime.gov.in లో ఫిర్యాదు నమోదు చేసి UTR/ట్రాన్సాక్షన్ ID సేవ్ చేయండి.")
        if "installed_app" in actions_taken:
            steps.append("వెంటనే ఇంటర్నెట్ ఆపి, తెలియని APK లేదా రిమోట్ యాప్స్ (AnyDesk/TeamViewer) అన్‌ఇన్‌స్టాల్ చేయండి.")
        if "clicked" in actions_taken or "shared_info" in actions_taken:
            steps.append("మరో సురక్షితమైన ఫోన్/కంప్యూటర్ నుండి బ్యాంకింగ్, UPI మరియు ఇమెయిల్ పాస్‌వర్డ్‌లు మార్చండి.")
        steps.append("మెసేజ్ స్క్రీన్‌షాట్‌లు, ఫోన్ నంబర్లు మరియు పేమెంట్ రసీదులను భద్రపరచండి.")
        return steps

    # English
    if "paid" in actions_taken or "shared_otp" in actions_taken:
        steps.append("Call 1930 immediately and request your bank/UPI app to freeze your card, UPI ID, or account.")
        steps.append("File an incident on https://cybercrime.gov.in with your UTR / transaction reference number.")
    if "installed_app" in actions_taken:
        steps.append("Turn off mobile data/Wi-Fi now and uninstall any unknown APK or remote-access app (AnyDesk, TeamViewer).")
    if "clicked" in actions_taken or "shared_info" in actions_taken:
        steps.append("From a separate clean device, change your banking, UPI PIN, and email passwords and enable 2FA.")
    steps.append("Preserve all evidence: screenshots of messages, sender phone numbers, URLs, and bank SMS alerts.")
    if len(steps) == 1:
        steps.insert(0, "Block and report the sender immediately; do not engage further.")
    return steps


def _build_complaint_draft(req: RecoveryRequest) -> str:
    actions_str = ", ".join(req.actions_taken) if req.actions_taken else "received scam attempt"
    amount_line = req.amount.strip() or "[Enter amount lost in INR, or '0' if no money lost]"
    details_line = req.details.strip() or "[Add date/time, sender phone number/UPI ID, and transaction UTR if any]"
    evidence_items = "; ".join(
        f"{rf.title}: '{rf.evidence}'" for rf in req.analysis.red_flags[:4]
    ) or req.analysis.summary

    return (
        "To,\n"
        "The Cyber Crime Cell / National Cyber Crime Reporting Portal (cybercrime.gov.in)\n\n"
        f"Subject: Complaint regarding suspected {req.analysis.scam_type} fraud\n\n"
        "Respected Sir/Madam,\n"
        f"I wish to report a digital scam ({req.analysis.scam_type}). "
        f"Summary of the suspicious communication: {req.analysis.summary}\n\n"
        f"Actions taken by me: {actions_str}\n"
        f"Amount involved: {amount_line}\n"
        f"Key indicators / evidence: {evidence_items}\n"
        f"Additional details (Sender/UTR/Timestamp): {details_line}\n\n"
        "I request immediate action to block the fraudulent account/link and trace/freeze any "
        "unauthorized transaction. Screenshots and message logs are attached.\n\n"
        "Sincerely,\n"
        "[Your Full Name]\n"
        "[Your Phone Number]\n"
        "[City, State]"
    )


@router.post("/recovery", response_model=RecoveryResponse)
def generate_recovery_plan(payload: RecoveryRequest) -> RecoveryResponse:
    """Return immediate recovery checklist and a ready-to-file cybercrime complaint draft."""
    lang: Language = payload.language or payload.analysis.language
    return RecoveryResponse(
        urgency_note=_URGENCY_NOTES[lang],
        checklist=_build_recovery_checklist(payload.actions_taken, lang),
        complaint_draft=_build_complaint_draft(payload),
        helplines=_HELPLINES,
        language=lang,
    )


@router.post("/family-warning", response_model=FamilyWarningResponse)
def generate_family_warning(payload: FamilyWarningRequest) -> FamilyWarningResponse:
    """Generate a short, plain-language WhatsApp warning and wa.me share link."""
    lang = payload.language
    flag_hint = payload.red_flags[0].title if payload.red_flags else payload.scam_type

    if lang == "hi":
        warning_text = (
            f"⚠️ परिवार के लिए साइबर सुरक्षा चेतावनी ({payload.scam_type})\n\n"
            f"यह संदेश/लिंक एक स्कैम है: {payload.summary}\n"
            f"मुख्य संकेत: {flag_hint}\n\n"
            "कृपया किसी अनजान लिंक पर क्लिक न करें और कभी भी OTP, UPI PIN या बैंक विवरण साझा न करें। "
            "धोखाधड़ी होने पर तुरंत 1930 पर कॉल करें या cybercrime.gov.in पर रिपोर्ट करें।"
        )
    elif lang == "te":
        warning_text = (
            f"⚠️ కుటుంబ సభ్యులకు సైబర్ భద్రతా హెచ్చరిక ({payload.scam_type})\n\n"
            f"ఈ మెసేజ్/లింక్ ఒక స్కామ్: {payload.summary}\n"
            f"ముఖ్య సంకేతం: {flag_hint}\n\n"
            "దయచేసి తెలియని లింక్‌లపై క్లిక్ చేయవద్దు, OTP లేదా UPI PIN ఎవరికీ చెప్పవద్దు. "
            "మోసం జరిగితే వెంటనే 1930 కు కాల్ చేయండి లేదా cybercrime.gov.in లో ఫిర్యాదు చేయండి."
        )
    else:
        warning_text = (
            f"⚠️ Family Cyber Safety Alert ({payload.scam_type})\n\n"
            f"Watch out for this scam: {payload.summary}\n"
            f"Red flag: {flag_hint}\n\n"
            "Never click unknown links or share OTP, UPI PIN, or bank details. "
            "If anyone is targeted, call 1930 immediately or report at cybercrime.gov.in."
        )

    return FamilyWarningResponse(
        warning_text=warning_text,
        whatsapp_url=f"https://wa.me/?text={quote(warning_text)}",
        language=lang,
    )
