"""FastAPI entry point for Rakshana AI with security headers and rate limiting."""

from __future__ import annotations

import logging
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from slowapi import Limiter
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from slowapi.util import get_remote_address

from app.config import get_settings
from app.routes.analyze import router as analyze_router
from app.routes.feedback import router as feedback_router
from app.routes.recovery import router as recovery_router
from app.routes.trainer import router as trainer_router

settings = get_settings()

logging.basicConfig(
    level=getattr(logging, settings.log_level.upper(), logging.INFO),
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)
logger = logging.getLogger("scamshield")
# Third-party request logs can include full URLs; keep them out of INFO output.
logging.getLogger("httpx").setLevel(logging.WARNING)
logging.getLogger("google_genai").setLevel(logging.WARNING)

STATIC_DIR = Path(__file__).resolve().parent.parent / "static"

limiter = Limiter(
    key_func=get_remote_address,
    default_limits=[settings.rate_limit],
)

app = FastAPI(
    title="Rakshana AI",
    description="AI Scam Shield: Detect, Explain & Prevent Digital Scams",
    version="1.0.0",
)
app.state.limiter = limiter
app.add_middleware(SlowAPIMiddleware)


@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request: Request, exc: RateLimitExceeded) -> JSONResponse:
    """Return a clean 429 JSON error when rate limit is exceeded."""
    return JSONResponse(
        status_code=429,
        content={"detail": "Rate limit exceeded. Please wait a moment before trying again."},
    )


@app.exception_handler(Exception)
async def safe_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Never expose raw stack traces to clients."""
    logger.exception("Unhandled error on %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected internal error occurred. Please try again."},
    )


@app.middleware("http")
async def security_headers_middleware(request: Request, call_next):
    """Attach strict security headers to all HTTP responses."""
    response = await call_next(request)
    response.headers["Content-Security-Policy"] = (
        "default-src 'self'; "
        "script-src 'self'; "
        "style-src 'self' https://fonts.googleapis.com; "
        "img-src 'self' data: blob:; "
        "connect-src 'self'; "
        "font-src 'self' https://fonts.gstatic.com; "
        "frame-ancestors 'none'; "
        "base-uri 'self'; "
        "form-action 'self'"
    )
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["X-Frame-Options"] = "DENY"
    return response


app.include_router(analyze_router)
app.include_router(recovery_router)
app.include_router(trainer_router)
app.include_router(feedback_router)

if STATIC_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


@app.get("/healthz")
@limiter.exempt
def healthz(request: Request) -> dict[str, str]:
    """Liveness and readiness health check endpoint."""
    return {"status": "ok", "service": "scamshield-ai"}


@app.get("/", response_model=None)
@limiter.exempt
def root(request: Request) -> FileResponse | JSONResponse:
    """Serve the frontend application or status JSON if static files are absent."""
    index_path = STATIC_DIR / "index.html"
    if index_path.exists():
        return FileResponse(index_path)
    return JSONResponse({"service": "scamshield-ai", "status": "ok"})