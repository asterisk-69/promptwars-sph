"""URL intelligence: safe redirect inspection and optional Google Safe Browsing v4 check."""

from __future__ import annotations

import ipaddress
import logging
import socket
from dataclasses import dataclass, field
from urllib.parse import urljoin, urlparse

import httpx

logger = logging.getLogger("scamshield.url_intel")

MAX_REDIRECT_HOPS = 5
REQUEST_TIMEOUT_SEC = 4.0
MAX_RESPONSE_BYTES = 100 * 1024  # 100 KB hard ceiling


@dataclass
class UrlIntelReport:
    """Collected intelligence for one extracted or user-submitted URL."""

    original_url: str
    final_url: str
    redirect_chain: list[str] = field(default_factory=list)
    status: str = "unknown"  # ok | redirected | blocked | unknown
    safe_browsing_hit: bool = False
    threat_types: list[str] = field(default_factory=list)


def _is_private_or_local_host(hostname: str) -> bool:
    """Prevent SSRF against loopback, private RFC1918, or cloud metadata IPs."""
    host = hostname.strip().lower().rstrip(".")
    if not host or host in {"localhost", "metadata.google.internal"}:
        return True
    try:
        ip_obj = ipaddress.ip_address(host.strip("[]"))
        return (
            ip_obj.is_private
            or ip_obj.is_loopback
            or ip_obj.is_link_local
            or ip_obj.is_reserved
            or ip_obj.is_multicast
        )
    except ValueError:
        pass

    try:
        infos = socket.getaddrinfo(host, None)
        for info in infos:
            addr = info[4][0]
            ip_obj = ipaddress.ip_address(addr)
            if (
                ip_obj.is_private
                or ip_obj.is_loopback
                or ip_obj.is_link_local
                or ip_obj.is_reserved
                or ip_obj.is_multicast
            ):
                return True
    except OSError:
        # DNS failure should not raise; let HTTP client handle or mark unknown
        return False
    return False


def follow_redirects_safely(
    url: str,
    client: httpx.Client | None = None,
    timeout: float = REQUEST_TIMEOUT_SEC,
    max_hops: int = MAX_REDIRECT_HOPS,
) -> tuple[str, list[str], str]:
    """Follow up to max_hops redirects via HEAD/streaming GET without downloading >100 KB."""
    chain: list[str] = [url]
    current = url
    own_client = client is None
    http_client = client or httpx.Client(timeout=timeout, follow_redirects=False)

    try:
        for _ in range(max_hops):
            parsed = urlparse(current)
            if parsed.scheme not in {"http", "https"} or not parsed.hostname:
                return current, chain, "unknown"
            if _is_private_or_local_host(parsed.hostname):
                return current, chain, "blocked"

            try:
                resp = http_client.head(current, timeout=timeout)
                if resp.status_code in {403, 405, 501}:
                    with http_client.stream("GET", current, timeout=timeout) as stream_resp:
                        content_len = stream_resp.headers.get("content-length")
                        if content_len and content_len.isdigit() and int(content_len) > MAX_RESPONSE_BYTES:
                            # We still inspect status/Location headers without reading body
                            pass
                        status_code = stream_resp.status_code
                        location = stream_resp.headers.get("location")
                else:
                    status_code = resp.status_code
                    location = resp.headers.get("location")
            except httpx.HTTPError as exc:
                logger.debug("URL check error for %s: %s", current, exc)
                return current, chain, "unknown"

            if status_code in {301, 302, 303, 307, 308} and location:
                next_url = urljoin(current, location)
                if next_url in chain:
                    return next_url, chain, "redirected"
                chain.append(next_url)
                current = next_url
                continue

            status_label = "redirected" if len(chain) > 1 else "ok"
            return current, chain, status_label

        return current, chain, "redirected"
    except Exception as exc:  # noqa: BLE001 - degrade gracefully on any unexpected failure
        logger.debug("Unexpected redirect error for %s: %s", url, exc)
        return current, chain, "unknown"
    finally:
        if own_client:
            http_client.close()


def check_safe_browsing(
    urls: list[str],
    api_key: str,
    client: httpx.Client | None = None,
    timeout: float = REQUEST_TIMEOUT_SEC,
) -> dict[str, list[str]]:
    """Query Google Safe Browsing API v4 for threat matches; returns {url: [threat_types]}."""
    if not api_key or not urls:
        return {}

    endpoint = "https://safebrowsing.googleapis.com/v4/threatMatches:find"
    # Key goes in a header so it never appears in URLs or access logs.
    headers = {"X-Goog-Api-Key": api_key}
    payload = {
        "client": {"clientId": "scamshield-ai", "clientVersion": "1.0.0"},
        "threatInfo": {
            "threatTypes": [
                "MALWARE",
                "SOCIAL_ENGINEERING",
                "UNWANTED_SOFTWARE",
                "POTENTIALLY_HARMFUL_APPLICATION",
            ],
            "platformTypes": ["ANY_PLATFORM"],
            "threatEntryTypes": ["URL"],
            "threatEntries": [{"url": u} for u in urls[:10]],
        },
    }

    own_client = client is None
    http_client = client or httpx.Client(timeout=timeout)
    try:
        resp = http_client.post(endpoint, json=payload, headers=headers, timeout=timeout)
        if resp.status_code != 200:
            logger.warning("Safe Browsing returned HTTP %s", resp.status_code)
            return {}
        data = resp.json()
        hits: dict[str, list[str]] = {}
        for match in data.get("matches", []):
            matched_url = match.get("threat", {}).get("url")
            threat_type = match.get("threatType", "SOCIAL_ENGINEERING")
            if matched_url:
                hits.setdefault(matched_url, []).append(threat_type)
        return hits
    except Exception as exc:  # noqa: BLE001
        logger.warning("Safe Browsing lookup failed: %s", exc)
        return {}
    finally:
        if own_client:
            http_client.close()


def inspect_urls(
    urls: list[str],
    safe_browsing_api_key: str = "",
    client: httpx.Client | None = None,
) -> list[UrlIntelReport]:
    """Run redirect following and optional Safe Browsing lookup on extracted URLs."""
    if not urls:
        return []

    reports: list[UrlIntelReport] = []
    urls_to_check_sb: list[str] = []

    for url in urls[:5]:
        final_url, chain, status = follow_redirects_safely(url, client=client)
        reports.append(
            UrlIntelReport(
                original_url=url,
                final_url=final_url,
                redirect_chain=chain,
                status=status,
            )
        )
        urls_to_check_sb.append(url)
        if final_url != url:
            urls_to_check_sb.append(final_url)

    if safe_browsing_api_key and urls_to_check_sb:
        sb_hits = check_safe_browsing(
            list(dict.fromkeys(urls_to_check_sb)),
            api_key=safe_browsing_api_key,
            client=client,
        )
        for report in reports:
            threats = sb_hits.get(report.original_url, []) + sb_hits.get(report.final_url, [])
            if threats:
                report.safe_browsing_hit = True
                report.threat_types = list(dict.fromkeys(threats))

    return reports