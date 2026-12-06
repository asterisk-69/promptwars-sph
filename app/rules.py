"""Pure-Python deterministic rule engine for scam and lookalike-domain detection."""

from __future__ import annotations

import ipaddress
import re
from dataclasses import dataclass, field
from urllib.parse import urlparse

from app.schemas import RedFlag, Severity

# Control characters except tab (\x09), LF (\x0a), CR (\x0d)
_CONTROL_CHAR_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")

# URL extraction: explicit http(s)://, www., multi-label domains, or domain/path
_URL_RE = re.compile(
    r"(?:https?://[^\s<>\"'\)\]]+|www\.[^\s<>\"'\)\]]+|"
    r"\b[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?"
    r"(?:\.[a-zA-Z0-9-]{1,63})+\.[a-zA-Z]{2,15}(?:/[^\s<>\"'\)\]]*)?|"
    r"\b[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.[a-zA-Z]{2,15}/[^\s<>\"'\)\]]*)",
    re.IGNORECASE,
)

SHORTENER_DOMAINS: frozenset[str] = frozenset(
    {
        "bit.ly",
        "tinyurl.com",
        "t.co",
        "goo.gl",
        "ow.ly",
        "is.gd",
        "buff.ly",
        "rb.gy",
        "cutt.ly",
        "tiny.cc",
        "shorturl.at",
        "rebrand.ly",
        "short.io",
        "bl.ink",
        "clk.sh",
    }
)

SUSPICIOUS_TLDS: frozenset[str] = frozenset(
    {
        "xyz",
        "top",
        "click",
        "loan",
        "work",
        "gq",
        "ml",
        "tk",
        "cf",
        "ga",
        "buzz",
        "club",
        "icu",
        "vip",
        "shop",
        "online",
        "site",
        "live",
        "pw",
        "cc",
        "info",
    }
)

# Brand token -> official domains for Indian banking, payments, e-commerce, and govt portals
OFFICIAL_BRANDS: dict[str, tuple[str, ...]] = {
    "sbi": ("sbi.co.in", "onlinesbi.sbi", "statebankofindia.com"),
    "hdfc": ("hdfcbank.com", "hdfc.com"),
    "icici": ("icicibank.com",),
    "axis": ("axisbank.com",),
    "kotak": ("kotak.com", "kotakbank.com"),
    "pnb": ("pnbindia.in", "netpnb.com"),
    "bob": ("bankofbaroda.in",),
    "canara": ("canarabank.com",),
    "paytm": ("paytm.com", "paytmbank.com"),
    "phonepe": ("phonepe.com",),
    "gpay": ("pay.google.com", "google.com"),
    "amazon": ("amazon.in", "amazon.com", "amzn.to"),
    "flipkart": ("flipkart.com",),
    "indiapost": ("indiapost.gov.in",),
    "irctc": ("irctc.co.in",),
    "epfo": ("epfindia.gov.in",),
    "uidai": ("uidai.gov.in",),
    "incometax": ("incometax.gov.in", "incometaxindiaefiling.gov.in"),
    "rbi": ("rbi.org.in",),
    "npci": ("npci.org.in",),
    "airtel": ("airtel.in",),
    "jio": ("jio.com",),
    "bluedart": ("bluedart.com",),
    "delhivery": ("delhivery.com",),
    "fedex": ("fedex.com",),
    "dhl": ("dhl.com",),
}

# Short brands require token boundaries to avoid false positives on unrelated words
_SHORT_BRANDS: frozenset[str] = frozenset({"sbi", "pnb", "bob", "rbi", "jio", "dhl"})


@dataclass(frozen=True)
class PatternRule:
    """A weighted regex rule for scam phrase matching."""

    category: str
    title: str
    pattern: re.Pattern[str]
    points: int
    severity: Severity
    is_otp_pin: bool = False


_PATTERN_RULES: tuple[PatternRule, ...] = (
    PatternRule(
        category="otp_pin",
        title="OTP, PIN, or sensitive credential request",
        pattern=re.compile(
            r"\b(?:share\s+(?:your\s+)?otp|enter\s+(?:your\s+)?otp|verify\s+otp|"
            r"upi\s*pin|m-?pin|atm\s*pin|cvv|card\s*number|net\s*banking\s*password|"
            r"otp\s*(?:bhejo|bataye|share|cheppandi|pampandi)|pin\s*daalo)\b",
            re.IGNORECASE,
        ),
        points=35,
        severity="high",
        is_otp_pin=True,
    ),
    PatternRule(
        category="otp_keyword",
        title="Mentions OTP / KYC / PAN / Aadhaar verification",
        pattern=re.compile(
            r"\b(?:otp|kyc\s+(?:has\s+|is\s+|will\s+be\s+)?(?:expired|pending|update|suspended|blocked|verify|verification)|"
            r"re-?kyc|update\s+(?:your\s+)?(?:kyc|pan|aadhaar)|"
            r"pan\s*card\s*(?:link|update|blocked)|aadhaar\s*update)\b",
            re.IGNORECASE,
        ),
        points=22,
        severity="high",
        is_otp_pin=False,
    ),
    PatternRule(
        category="urgency_threat",
        title="Urgency or account-suspension threat",
        pattern=re.compile(
            r"\b(?:account\s*(?:will\s*be\s*|is\s*|has\s*been\s*)?(?:blocked|suspended|frozen|closed|deactivated)|"
            r"blocked\s*today|within\s*\d+\s*hours?|last\s*(?:warning|chance|notice)|"
            r"act\s*now|urgent(?:ly)?|immediately|disconnect(?:ed)?\s*(?:today|tonight)|"
            r"khata\s*band|abhi\s*karo|turant|ventane|account\s*block\s*avutundi|"
            r"sim\s*(?:will\s*be\s*)?blocked)\b",
            re.IGNORECASE,
        ),
        points=25,
        severity="high",
    ),
    PatternRule(
        category="digital_arrest",
        title="Authority impersonation or 'digital arrest' intimidation",
        pattern=re.compile(
            r"\b(?:digital\s*arrest|arrest\s*warrant|cbi\s*(?:officer|notice|case)|"
            r"ncb|narcotics|money\s*laundering|illegal\s*parcel|customs\s*seized|"
            r"cyber\s*(?:cell|police)\s*(?:notice|case|warrant)|trai\s*(?:notice|disconnect)|"
            r"police\s*case\s*registered|fir\s*against\s*you)\b",
            re.IGNORECASE,
        ),
        points=35,
        severity="high",
    ),
    PatternRule(
        category="job_task",
        title="Fake job, task scam, or upfront registration fee",
        pattern=re.compile(
            r"\b(?:work\s*from\s*home|part[\s-]time\s*job|daily\s*(?:income|earning|payout)|"
            r"earn\s*(?:rs\.?|inr|₹)?\s*\d[\d,]*\s*(?:per\s*day|daily|weekly)|"
            r"pay\s*(?:registration|joining|security)\s*fee|processing\s*fee|"
            r"like\s*(?:and|&)\s*(?:subscribe|earn)|telegram\s*task|prepaid\s*task|"
            r"ghar\s*baithe\s*kamaye|intlo\s*undi\s*sumpadinchandi)\b",
            re.IGNORECASE,
        ),
        points=25,
        severity="high",
    ),
    PatternRule(
        category="lottery_prize",
        title="Too-good-to-be-true prize, lottery, or refund lure",
        pattern=re.compile(
            r"\b(?:lottery|congratulations[!,\s]+you\s*(?:have\s*)?won|prize\s*money|"
            r"lucky\s*draw|kbc\s*winner|claim\s*(?:your\s*)?(?:prize|reward|refund|cashback)|"
            r"tax\s*refund|electricity\s*bill\s*refund|unclaimed\s*amount|"
            r"double\s*your\s*money|guaranteed\s*returns?|inaam\s*jeeta|gelicharu)\b",
            re.IGNORECASE,
        ),
        points=25,
        severity="high",
    ),
    PatternRule(
        category="remote_apk",
        title="Suspicious APK download or remote-access app request",
        pattern=re.compile(
            r"\b(?:download\s*(?:the\s*)?apk|\.apk\b|anydesk|teamviewer|quicksupport|"
            r"rustdesk|screen\s*share\s*app|install\s*support\s*app)\b",
            re.IGNORECASE,
        ),
        points=30,
        severity="high",
    ),
    PatternRule(
        category="payment_qr",
        title="Payment / QR / UPI collect lure",
        pattern=re.compile(
            r"\b(?:scan\s*(?:the\s*)?qr\s*(?:code\s*)?to\s*receive|"
            r"enter\s*pin\s*to\s*receive|approve\s*(?:upi\s*)?collect\s*request|"
            r"send\s*(?:rs\.?|inr|₹)\s*\d+\s*to\s*verify)\b",
            re.IGNORECASE,
        ),
        points=30,
        severity="high",
        is_otp_pin=True,
    ),
)


@dataclass
class RuleResult:
    """Output of the deterministic rule engine."""

    rule_score: int
    flags: list[RedFlag] = field(default_factory=list)
    extracted_urls: list[str] = field(default_factory=list)
    has_otp_pin_request: bool = False
    has_link: bool = False
    has_lookalike: bool = False


def sanitize_text(text: str, max_chars: int = 5000) -> str:
    """Trim, strip unsafe control characters, and enforce max character limit."""
    if not text:
        return ""
    cleaned = _CONTROL_CHAR_RE.sub("", text)
    return cleaned.strip()[:max_chars]


def sanitize_url(url: str, max_chars: int = 2048) -> str:
    """Sanitize a standalone URL input string."""
    if not url:
        return ""
    cleaned = _CONTROL_CHAR_RE.sub("", url).strip()[:max_chars]
    return cleaned


def extract_urls(text: str, explicit_url: str = "") -> list[str]:
    """Extract unique normalized URLs from text and optional explicit URL field."""
    candidates: list[str] = []
    if explicit_url:
        candidates.append(explicit_url.strip())
    for match in _URL_RE.finditer(text or ""):
        candidates.append(match.group(0).rstrip(".,;:!?)\"'"))

    seen: set[str] = set()
    urls: list[str] = []
    for raw in candidates:
        if not raw:
            continue
        normalized = raw if raw.lower().startswith(("http://", "https://")) else f"http://{raw}"
        parsed = urlparse(normalized)
        if not parsed.hostname:
            continue
        if normalized not in seen:
            seen.add(normalized)
            urls.append(normalized)
    return urls


def levenshtein_distance(a: str, b: str) -> int:
    """Compute Levenshtein edit distance between two strings."""
    if a == b:
        return 0
    if not a:
        return len(b)
    if not b:
        return len(a)
    prev = list(range(len(b) + 1))
    for i, ch_a in enumerate(a, start=1):
        curr = [i]
        for j, ch_b in enumerate(b, start=1):
            cost = 0 if ch_a == ch_b else 1
            curr.append(min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost))
        prev = curr
    return prev[-1]


def _normalize_homoglyph_variants(label: str) -> tuple[str, str]:
    base = (
        label.lower()
        .replace("0", "o")
        .replace("3", "e")
        .replace("5", "s")
        .replace("rn", "m")
    )
    return base.replace("1", "l"), base.replace("1", "i")


def _is_official_host(host: str, official_domains: tuple[str, ...]) -> bool:
    host = host.lower().rstrip(".")
    for dom in official_domains:
        if host == dom or host.endswith(f".{dom}"):
            return True
    return False


def detect_lookalike_brand(host: str) -> tuple[str, str] | None:
    """Return (brand, reason) if host impersonates an official Indian brand, else None."""
    host_l = host.lower().rstrip(".")
    labels = [lbl for lbl in host_l.split(".") if lbl]
    if len(labels) < 2:
        return None

    # Ignore common country/generic second-level labels like co, gov, org, com, in
    ignorable = {"co", "gov", "org", "com", "net", "in", "ac", "edu"}
    meaningful_labels = [lbl for lbl in labels[:-1] if lbl not in ignorable]

    for brand, official_domains in OFFICIAL_BRANDS.items():
        if _is_official_host(host_l, official_domains):
            continue

        # 1. Exact brand token inside a non-official domain (e.g., sbi-kyc-update.xyz)
        if brand in _SHORT_BRANDS:
            token_re = re.compile(rf"(?:^|[-_0-9]){re.escape(brand)}(?:$|[-_0-9])")
            for lbl in meaningful_labels:
                if token_re.search(lbl):
                    return brand, f"domain '{host_l}' uses '{brand}' outside official {official_domains[0]}"
        else:
            for lbl in meaningful_labels:
                if brand in lbl:
                    return brand, f"domain '{host_l}' embeds '{brand}' outside official {official_domains[0]}"

        # 2. Homoglyph / typo-squatting via Levenshtein distance against brand / SLD
        official_slds = {d.split(".")[0] for d in official_domains}
        targets = {brand} | official_slds
        for lbl in meaningful_labels:
            # Split hyphenated chunks as well as whole label
            chunks = [lbl] + [c for c in re.split(r"[-_]", lbl) if c]
            for chunk in chunks:
                norm_variants = _normalize_homoglyph_variants(chunk)
                for target in targets:
                    if len(target) < 4:
                        # For 3-char brands like sbi, flag homoglyph exact match (e.g., sb1 -> sbi)
                        if chunk != target and target in norm_variants:
                            return brand, f"domain '{host_l}' mimics '{target}' via lookalike characters"
                        continue
                    max_dist = 1 if len(target) <= 5 else 2
                    dist_raw = levenshtein_distance(chunk, target)
                    dist_norm = min(levenshtein_distance(n, target) for n in norm_variants)
                    if chunk != target and min(dist_raw, dist_norm) <= max_dist and abs(len(chunk) - len(target)) <= 2:
                        return brand, f"domain '{host_l}' closely resembles '{target}' (typosquatting)"
    return None


def _is_ip_host(host: str) -> bool:
    try:
        ipaddress.ip_address(host.strip("[]"))
        return True
    except ValueError:
        return False


def analyze_url_syntax(url: str) -> tuple[int, list[RedFlag], bool]:
    """Inspect a single URL's syntax for suspicious patterns and lookalike domains."""
    score = 0
    flags: list[RedFlag] = []
    has_lookalike = False

    parsed = urlparse(url)
    host = (parsed.hostname or "").lower()
    if not host:
        return score, flags, has_lookalike

    if "@" in parsed.netloc:
        score += 30
        flags.append(
            RedFlag(
                title="Deceptive '@' character in URL",
                evidence=url,
                severity="high",
            )
        )

    if _is_ip_host(host):
        score += 35
        flags.append(
            RedFlag(
                title="Raw IP address used instead of domain name",
                evidence=url,
                severity="high",
            )
        )
    else:
        if "xn--" in host:
            score += 25
            flags.append(
                RedFlag(
                    title="Punycode (internationalized) domain detected",
                    evidence=host,
                    severity="high",
                )
            )

        if host in SHORTENER_DOMAINS or any(host.endswith(f".{s}") for s in SHORTENER_DOMAINS):
            score += 20
            flags.append(
                RedFlag(
                    title="URL shortener hides true destination",
                    evidence=url,
                    severity="medium",
                )
            )

        labels = [lbl for lbl in host.split(".") if lbl]
        if labels:
            tld = labels[-1]
            if tld in SUSPICIOUS_TLDS:
                score += 18
                flags.append(
                    RedFlag(
                        title=f"High-risk top-level domain (.{tld})",
                        evidence=host,
                        severity="medium",
                    )
                )
        if len(labels) >= 4:
            score += 15
            flags.append(
                RedFlag(
                    title="Excessive subdomains in link",
                    evidence=host,
                    severity="medium",
                )
            )

        lookalike = detect_lookalike_brand(host)
        if lookalike is not None:
            brand, reason = lookalike
            has_lookalike = True
            score += 35
            flags.append(
                RedFlag(
                    title=f"Lookalike brand domain impersonating {brand.upper()}",
                    evidence=reason,
                    severity="high",
                )
            )

    if parsed.scheme == "http" and any(
        kw in url.lower() for kw in ("login", "kyc", "verify", "bank", "pay", "upi", "update")
    ):
        score += 10
        flags.append(
            RedFlag(
                title="Insecure HTTP link requesting sensitive action",
                evidence=url,
                severity="medium",
            )
        )

    return score, flags, has_lookalike


def evaluate_rules(text: str, explicit_url: str = "") -> RuleResult:
    """Run all deterministic scam rules against text and optional explicit URL."""
    clean_text = sanitize_text(text)
    clean_url = sanitize_url(explicit_url)

    total_score = 0
    flags: list[RedFlag] = []
    has_otp_pin = False
    has_lookalike = False

    for rule in _PATTERN_RULES:
        match = rule.pattern.search(clean_text)
        if match:
            total_score += rule.points
            if rule.is_otp_pin:
                has_otp_pin = True
            flags.append(
                RedFlag(
                    title=rule.title,
                    evidence=match.group(0),
                    severity=rule.severity,
                )
            )

    if re.search(r"\b(?:otp|m-?pin|upi\s*pin|atm\s*pin|cvv)\b", clean_text, re.IGNORECASE):
        has_otp_pin = True

    urls = extract_urls(clean_text, clean_url)
    has_link = len(urls) > 0
    for url in urls:
        u_score, u_flags, u_lookalike = analyze_url_syntax(url)
        total_score += u_score
        flags.extend(u_flags)
        if u_lookalike:
            has_lookalike = True

    return RuleResult(
        rule_score=min(100, total_score),
        flags=flags,
        extracted_urls=urls,
        has_otp_pin_request=has_otp_pin,
        has_link=has_link,
        has_lookalike=has_lookalike,
    )
