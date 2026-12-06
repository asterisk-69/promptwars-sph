"""Unit tests for score fusion and hard safety rules."""

from app.scoring import fuse_scores, score_to_verdict


def test_score_to_verdict_boundaries():
    assert score_to_verdict(0) == "SAFE"
    assert score_to_verdict(30) == "SAFE"
    assert score_to_verdict(31) == "SUSPICIOUS"
    assert score_to_verdict(69) == "SUSPICIOUS"
    assert score_to_verdict(70) == "SCAM"
    assert score_to_verdict(100) == "SCAM"


def test_fusion_with_all_three_models():
    # 0.5*80 + 0.3*60 + 0.2*90 = 40 + 18 + 18 = 76
    score, verdict = fuse_scores(gemini_score=80, rule_score=60, model_score=90)
    assert score == 76
    assert verdict == "SCAM"


def test_fusion_renormalizes_without_adaption_model():
    # (0.5*80 + 0.3*40) / 0.8 = (40 + 12) / 0.8 = 65
    score, verdict = fuse_scores(gemini_score=80, rule_score=40, model_score=None)
    assert score == 65
    assert verdict == "SUSPICIOUS"


def test_fusion_without_gemini_falls_back_to_rules():
    score, verdict = fuse_scores(gemini_score=None, rule_score=90, model_score=None)
    assert score == 90
    assert verdict == "SCAM"


def test_hard_rules_safe_browsing_and_otp_plus_link():
    score_sb, verdict_sb = fuse_scores(gemini_score=10, rule_score=10, safe_browsing_hit=True)
    assert score_sb >= 80
    assert verdict_sb == "SCAM"

    score_otp, verdict_otp = fuse_scores(gemini_score=20, rule_score=20, has_otp_pin_and_link=True)
    assert score_otp >= 80
    assert verdict_otp == "SCAM"


def test_injection_boost_adds_20_and_caps_at_100():
    score, _ = fuse_scores(gemini_score=20, rule_score=20, injection_boost=20)
    assert score == 40

    capped, verdict = fuse_scores(gemini_score=95, rule_score=95, injection_boost=20)
    assert capped == 100
    assert verdict == "SCAM"


def test_confident_gemini_scam_not_diluted_by_low_rule_score():
    score, verdict = fuse_scores(gemini_score=90, rule_score=25, model_score=None)
    assert score >= 70
    assert verdict == "SCAM"


def test_moderate_gemini_score_has_no_floor():
    score, verdict = fuse_scores(gemini_score=60, rule_score=20, model_score=None)
    assert score < 70