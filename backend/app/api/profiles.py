from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict

from app.api.dependencies import get_current_user
from app.core.clients import get_supabase


router = APIRouter(
    prefix="/api/profiles",
    tags=["Profiles"],
)


class ProfileRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    goal: Literal["habit", "strength", "energy"]
    duration: Literal[5, 10, 15, 20]
    location: Literal["home", "gym", "outdoors"]


@router.put("/me")
def save_profile(
    profile: ProfileRequest,
    user_id: str = Depends(get_current_user),
):
    payload = {
        "id": user_id,
        **profile.model_dump(),
    }

    result = (
        get_supabase()
        .table("profiles")
        .upsert(payload, on_conflict="id")
        .execute()
    )

    return result.data[0] if result.data else payload


@router.get("/me")
def read_profile(
    user_id: str = Depends(get_current_user),
):
    result = (
        get_supabase()
        .table("profiles")
        .select("*")
        .eq("id", user_id)
        .limit(1)
        .execute()
    )

    if not result.data:
        raise HTTPException(
            status_code=404,
            detail="Profile not found",
        )

    return result.data[0]
