from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict
from starlette.concurrency import run_in_threadpool

from app.api.dependencies import get_current_user
from app.core.clients import get_supabase
from app.schemas.mission import MissionRequest
from app.agents.comeback_engine import generate_mission


router = APIRouter(
    prefix="/api/missions",
    tags=["Missions"],
)


class MissionCheckIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    energy: Literal["low", "medium", "high"] = "medium"

    comeback_reason: Literal[
        "busy", "tired", "bored", "break"
    ] | None = None

    needs_rest: bool = False


def load_context(user_id: str, checkin: MissionCheckIn):
    db = get_supabase()

    profiles = (
        db.table("profiles")
        .select("*")
        .eq("id", user_id)
        .limit(1)
        .execute()
    )

    if not profiles.data:
        raise HTTPException(
            status_code=404,
            detail="Complete onboarding first",
        )

    profile = profiles.data[0]

    history = (
        db.table("workout_sessions")
        .select("completed_at", count="exact")
        .eq("user_id", user_id)
        .order("completed_at", desc=True)
        .limit(1)
        .execute()
    )

    days_since = None

    if history.data:
        timestamp = history.data[0]["completed_at"]

        last_workout = datetime.fromisoformat(
            timestamp.replace("Z", "+00:00")
        )

        days_since = max(
            0,
            (datetime.now(timezone.utc) - last_workout).days,
        )

    return MissionRequest(
        goal=profile["goal"],
        duration=profile["duration"],
        location=profile["location"],
        energy=checkin.energy,
        comeback_reason=checkin.comeback_reason,
        needs_rest=checkin.needs_rest,
        completed_sessions=history.count or 0,
        days_since_last_workout=days_since,
    )


def persist_mission(user_id, context, mission):
    result = (
        get_supabase()
        .table("ai_missions")
        .insert({
            "user_id": user_id,
            "context": context.model_dump(mode="json"),
            "generated_plan": mission.model_dump(mode="json"),
            "source": mission.source,
            "model": mission.model,
            "latency_ms": mission.latency_ms,
            "input_tokens": mission.input_tokens,
            "output_tokens": mission.output_tokens,
        })
        .execute()
    )

    return result.data[0]["id"]


@router.post("/generate")
async def create_mission(
    checkin: MissionCheckIn,
    user_id: str = Depends(get_current_user),
):
    context = await run_in_threadpool(
        load_context,
        user_id,
        checkin,
    )

    mission = await generate_mission(context)

    mission_id = await run_in_threadpool(
        persist_mission,
        user_id,
        context,
        mission,
    )

    return {
        "mission_id": mission_id,
        **mission.model_dump(),
    }
