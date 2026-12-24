from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials
from fastapi.security import HTTPBearer

from app.core.clients import get_supabase

security = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
) -> str:

    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Authentication required",
        )

    try:
        response = get_supabase().auth.get_user(
            credentials.credentials
        )
    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired session",
        )

    if not response.user:
        raise HTTPException(
            status_code=401,
            detail="Invalid session",
        )

    return str(response.user.id)
