"""Unit tests for the pure-Python deterministic rule engine."""

from app.rules import (
    detect_lookalike_brand,
    evaluate_rules,
    extract_urls,
    levenshtein_distance,
    sanitize_text,
)


def test_sanitize_strips_control_chars_and_truncates():
    raw = "  hello\x00world\x07\nline2  " + ("a" * 5500)
    cleaned = sanitize_text(raw, max_chars=5000)
    assert "\x00" not in cleaned
    assert "\x07" not in cleaned
    assert "\n" in cleaned
    assert len(cleaned) == 5000


def test_sbi_kyc_scam_high_score_and_flags():
    msg = (
        "Dear customer your SBI KYC has expired, account will be blocked today. "
        "Update now: http://sbi-kyc-update.xyz/login"
    )
    res = evaluate_rules(msg)
    assert res.rule_score >= 80
    assert res.has_link is True
    assert res.has_lookalike is True
    titles = [f.title.lower() for f in res.flags]
    assert any("lookalike" in t for t in titles)
    assert any("urgency" in t or "blocked" in t for t in titles)
    assert any("kyc" in t for t in titles)
    assert any(".xyz" in t for t in titles)


def test_otp_plus_link_flagged():
    res = evaluate_rules("Share your OTP now to avoid suspension: http://example.xyz/verify")
    assert res.has_otp_pin_request is True
    assert res.has_link is True


def test_safe_message_scores_zero():
    res = evaluate_rules("Hi, meeting moved to 4pm in conference room B.")
    assert res.rule_score == 0
    assert res.flags == []
    assert res.has_link is False


def test_official_sbi_domain_not_flagged_as_lookalike():
    assert detect_lookalike_brand("onlinesbi.sbi") is None
    assert detect_lookalike_brand("sbi.co.in") is None
    assert detect_lookalike_brand("www.hdfcbank.com") is None
    assert detect_lookalike_brand("possible.com") is None


def test_lookalike_typosquatting_and_homoglyphs():
    assert detect_lookalike_brand("paytmm-cashback.com") is not None
    assert detect_lookalike_brand("amaz0n-deals.in") is not None
    assert detect_lookalike_brand("hdfcbnk-verify.com") is not None
    assert detect_lookalike_brand("indiapost-parcel.top") is not None
    assert detect_lookalike_brand("sb1-online.xyz") is not None


def test_url_syntax_flags_ip_at_punycode_subdomains_shortener():
    res_ip = evaluate_rules("Pay now at http://192.168.10.22/upi")
    assert any("IP address" in f.title for f in res_ip.flags)

    res_at = evaluate_rules("Verify https://sbi.co.in@evil.xyz/login")
    assert any("'@'" in f.title for f in res_at.flags)

    res_puny = evaluate_rules("Check https://xn--pple-43d.com/login")
    assert any("Punycode" in f.title for f in res_puny.flags)

    res_short = evaluate_rules("Claim prize here: https://bit.ly/3xFake")
    assert any("shortener" in f.title.lower() for f in res_short.flags)

    res_sub = evaluate_rules("Visit https://a.b.c.d.evil.com/verify")
    assert any("subdomains" in f.title.lower() for f in res_sub.flags)


def test_hinglish_and_telugu_transliteration_patterns():
    res_hi = evaluate_rules("Aapka khata band ho jayega turant OTP bhejo")
    assert res_hi.rule_score >= 50
    assert res_hi.has_otp_pin_request is True

    res_te = evaluate_rules("Mee account block avutundi ventane OTP cheppandi")
    assert res_te.rule_score >= 50
    assert res_te.has_otp_pin_request is True


def test_digital_arrest_and_job_scam_patterns():
    res_arrest = evaluate_rules("CBI officer here, you are under digital arrest for illegal parcel.")
    assert any("digital arrest" in f.title.lower() for f in res_arrest.flags)

    res_job = evaluate_rules("Work from home part-time job! Earn Rs 5000 per day, pay registration fee.")
    assert any("job" in f.title.lower() for f in res_job.flags)


def test_extract_urls_combines_text_and_explicit():
    urls = extract_urls("Click bit.ly/abc now", explicit_url="https://example.org/test")
    assert "https://example.org/test" in urls
    assert "http://bit.ly/abc" in urls


def test_levenshtein_distance_accuracy():
    assert levenshtein_distance("paytm", "paytm") == 0
    assert levenshtein_distance("paytmm", "paytm") == 1
    assert levenshtein_distance("amaz0n", "amazon") == 1


def test_bare_domain_with_trailing_slash_is_extracted():
    text = "Verify your identity immediately or your card will be blocked: sbi-kycupdate.login/"
    result = evaluate_rules(text, "")
    assert result.has_link
    assert result.rule_score > 25