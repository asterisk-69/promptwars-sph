"""Application configuration loaded from environment variables."""

from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Typed application settings."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    gemini_api_key: str = ""
    gemini_model: str = "gemini-3.5-flash"
    gemini_fallback_model: str = "gemini-3.5-flash-lite"
    gemini_timeout_sec: int = 25
    safe_browsing_api_key: str = ""
    adaption_model_endpoint: str = ""
    adaption_api_key: str = ""
    use_firestore: bool = False
    log_level: str = "INFO"
    rate_limit: str = "20/minute"
    max_text_chars: int = 5000
    max_url_chars: int = 2048
    max_image_bytes: int = 4 * 1024 * 1024
    feedback_file: str = "data/feedback.jsonl"


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return cached application settings instance."""
    return Settings()