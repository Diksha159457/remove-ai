import logging

import httpx

from fastapi import Depends, HTTPException
from fastapi.security import (
    HTTPAuthorizationCredentials,
    HTTPBearer,
)
from supabase_auth.errors import (
    AuthApiError,
    AuthRetryableError,
)

from app.core.clients import get_supabase


logger = logging.getLogger(__name__)
security = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
) -> str:

    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        response = get_supabase().auth.get_user(
            credentials.credentials
        )

    except (AuthRetryableError, httpx.RequestError):
        logger.warning("Authentication service unavailable")

        raise HTTPException(
            status_code=503,
            detail="Authentication temporarily unavailable. Please retry.",
        )

    except AuthApiError as exc:
        if getattr(exc, "status", None) in (400, 401, 403):
            raise HTTPException(
                status_code=401,
                detail="Invalid or expired session",
                headers={"WWW-Authenticate": "Bearer"},
            )

        logger.warning("Authentication provider error")

        raise HTTPException(
            status_code=503,
            detail="Authentication service unavailable",
        )

    except Exception:
        logger.exception("Unexpected authentication failure")

        raise HTTPException(
            status_code=503,
            detail="Unable to verify session. Please retry.",
        )

    if not response.user:
        raise HTTPException(
            status_code=401,
            detail="Invalid session",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return str(response.user.id)
