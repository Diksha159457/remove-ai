from datetime import datetime, timezone
from typing import Literal
from uuid import UUID
import math

from app.api.squads import squad_details
from app.services.squad_strategy import build_squad_strategy

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict
from starlette.concurrency import run_in_threadpool

from app.api.dependencies import get_current_user
from app.core.clients import get_supabase
from app.core.rate_limit import mission_limiter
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
    squad_id: UUID | None = None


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


def persist_mission(
    user_id, context, mission, squad_context=None
):
    context_payload = context.model_dump(mode="json")

    if squad_context is not None:
        context_payload["squad_context"] = squad_context

    result = (
        get_supabase()
        .table("ai_missions")
        .insert({
            "user_id": user_id,
            "context": context_payload,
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
    mission_limiter.check(user_id)

    context = await run_in_threadpool(
        load_context,
        user_id,
        checkin,
    )

    squad_context = None

    if checkin.squad_id is not None:
        squad = await run_in_threadpool(
            squad_details,
            checkin.squad_id,
            user_id,
        )

        week_end = datetime.fromisoformat(
            squad["week_end"].replace("Z", "+00:00")
        )

        days_remaining = max(
            1,
            math.ceil(
                (week_end - datetime.now(timezone.utc))
                .total_seconds() / 86400
            ),
        )

        strategy = build_squad_strategy(
            target_minutes=squad["target_minutes"],
            total_seconds=squad["total_seconds"],
            member_count=squad["member_count"],
            days_remaining=days_remaining,
            preferred_minutes=context.duration,
            energy=context.energy,
            needs_rest=context.needs_rest,
        )

        if strategy.suggested_minutes > 0:
            context = context.model_copy(
                update={
                    "duration": strategy.suggested_minutes
                }
            )

        squad_context = {
            "squad_id": str(checkin.squad_id),
            "squad_name": squad["name"],
            "suggested_minutes": strategy.suggested_minutes,
            "remaining_minutes": strategy.remaining_minutes,
            "days_remaining": strategy.days_remaining,
            "message": strategy.message,
        }

    async with mission_limiter.slot():
        mission = await generate_mission(context)

    if squad_context is not None:
        squad_context["actual_minutes"] = (
            mission.duration_seconds / 60
        )

        if (
            squad_context["suggested_minutes"] > 0
            and mission.duration_seconds > 0
        ):
            squad_context["message"] = (
                f"A {mission.duration_seconds / 60:g}-minute "
                "mission can help your squad move forward "
                "at your own pace."
            )

        mission = mission.model_copy(
            update={
                "adaptation_reason": (
                    mission.adaptation_reason
                    + " "
                    + squad_context["message"]
                )
            }
        )

    mission_id = await run_in_threadpool(
        persist_mission,
        user_id,
        context,
        mission,
        squad_context,
    )

    return {
        "mission_id": mission_id,
        **mission.model_dump(),
        "squad_context": squad_context,
    }
