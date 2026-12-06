"""Unit tests for URL intelligence (redirect following and Safe Browsing)."""

import httpx

from app.url_intel import check_safe_browsing, follow_redirects_safely, inspect_urls


def test_follow_redirects_chain_and_final_url():
    def handler(request: httpx.Request) -> httpx.Response:
        if str(request.url) == "https://short.example/a":
            return httpx.Response(302, headers={"Location": "https://mid.example/b"})
        if str(request.url) == "https://mid.example/b":
            return httpx.Response(301, headers={"Location": "https://final.example/login"})
        return httpx.Response(200)

    transport = httpx.MockTransport(handler)
    with httpx.Client(transport=transport, follow_redirects=False) as client:
        final_url, chain, status = follow_redirects_safely(
            "https://short.example/a", client=client
        )

    assert final_url == "https://final.example/login"
    assert len(chain) == 3
    assert status == "redirected"


def test_follow_redirects_falls_back_to_get_on_405():
    methods_seen: list[str] = []

    def handler(request: httpx.Request) -> httpx.Response:
        methods_seen.append(request.method)
        if request.method == "HEAD":
            return httpx.Response(405)
        return httpx.Response(200, text="ok")

    transport = httpx.MockTransport(handler)
    with httpx.Client(transport=transport, follow_redirects=False) as client:
        final_url, _, status = follow_redirects_safely("https://example.com/test", client=client)

    assert methods_seen == ["HEAD", "GET"]
    assert final_url == "https://example.com/test"
    assert status == "ok"


def test_private_ip_blocked_for_ssrf():
    final_url, _, status = follow_redirects_safely("http://127.0.0.1:8080/admin")
    assert status == "blocked"
    assert "127.0.0.1" in final_url

    _, _, status_meta = follow_redirects_safely("http://169.254.169.254/latest/meta-data/")
    assert status_meta == "blocked"


def test_network_error_degrades_to_unknown():
    def handler(request: httpx.Request) -> httpx.Response:
        raise httpx.ConnectTimeout("timeout")

    transport = httpx.MockTransport(handler)
    with httpx.Client(transport=transport, follow_redirects=False) as client:
        final_url, _, status = follow_redirects_safely("https://unreachable.example/", client=client)

    assert status == "unknown"
    assert final_url == "https://unreachable.example/"


def test_safe_browsing_hit_and_graceful_skip():
    assert check_safe_browsing(["https://evil.xyz"], api_key="") == {}

    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(
            200,
            json={
                "matches": [
                    {
                        "threatType": "SOCIAL_ENGINEERING",
                        "threat": {"url": "https://evil.xyz/login"},
                    }
                ]
            },
        )

    transport = httpx.MockTransport(handler)
    with httpx.Client(transport=transport) as client:
        reports = inspect_urls(
            ["https://evil.xyz/login"],
            safe_browsing_api_key="dummy-key",
            client=client,
        )
    # Note: MockTransport handles both HEAD and POST here; inspect_urls returns hit
    assert len(reports) == 1
    assert reports[0].safe_browsing_hit is True
    assert "SOCIAL_ENGINEERING" in reports[0].threat_types
