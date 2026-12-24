from functools import lru_cache

from groq import AsyncGroq
from supabase import create_client

from app.core.config import get_settings


@lru_cache
def get_supabase():
    settings = get_settings()

    return create_client(
        settings.supabase_url,
        settings.supabase_secret_key.get_secret_value(),
    )


@lru_cache
def get_groq():
    settings = get_settings()

    return AsyncGroq(
        api_key=settings.groq_api_key.get_secret_value(),
        timeout=settings.ai_timeout_seconds,
        max_retries=0,
    )
