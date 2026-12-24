from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict

from app.api.dependencies import get_current_user
from app.core.clients import get_supabase


router = APIRouter(
    prefix="/api/workouts",
    tags=["Workouts"],
)


class WorkoutCompletion(BaseModel):
    model_config = ConfigDict(extra="forbid")

    mission_id: UUID


@router.post("/complete")
def complete_workout(
    request: WorkoutCompletion,
    user_id: str = Depends(get_current_user),
):
    db = get_supabase()
    mission_id = str(request.mission_id)

    result = (
        db.table("ai_missions")
        .select("*")
        .eq("id", mission_id)
        .eq("user_id", user_id)
        .limit(1)
        .execute()
    )

    if not result.data:
        raise HTTPException(
            status_code=404,
            detail="Mission not found",
        )

    mission = result.data[0]
    plan = mission["generated_plan"]
    context = mission["context"]

    duration = plan["duration_seconds"]

    if mission["source"] == "rest" or duration <= 0:
        raise HTTPException(
            status_code=400,
            detail="Rest missions cannot be recorded as workouts",
        )

    payload = {
        "user_id": user_id,
        "mission_id": mission_id,
        "title": plan["title"],
        "duration_seconds": duration,
        "energy": context["energy"],
        "comeback_reason": context.get("comeback_reason"),
    }

    db.table("workout_sessions").upsert(
        payload,
        on_conflict="mission_id",
        ignore_duplicates=True,
    ).execute()

    saved = (
        db.table("workout_sessions")
        .select("*")
        .eq("mission_id", mission_id)
        .eq("user_id", user_id)
        .limit(1)
        .execute()
    )

    if not saved.data:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve completed workout",
        )

    return {
        "status": "completed",
        "workout": saved.data[0],
    }


@router.get("/history")
def workout_history(
    user_id: str = Depends(get_current_user),
):
    result = (
        get_supabase()
        .table("workout_sessions")
        .select("*")
        .eq("user_id", user_id)
        .order("completed_at", desc=True)
        .limit(30)
        .execute()
    )

    return {"workouts": result.data}


@router.get("/stats")
def workout_stats(
    user_id: str = Depends(get_current_user),
):
    db = get_supabase()
    total_seconds = 0
    completed_sessions = 0
    offset = 0
    page_size = 500

    while True:
        result = (
            db.table("workout_sessions")
            .select("id,duration_seconds")
            .eq("user_id", user_id)
            .order("id")
            .range(offset, offset + page_size - 1)
            .execute()
        )

        rows = result.data

        completed_sessions += len(rows)

        total_seconds += sum(
            row["duration_seconds"] for row in rows
        )

        if len(rows) < page_size:
            break

        offset += page_size

    return {
        "completed_sessions": completed_sessions,
        "total_seconds": total_seconds,
        "total_minutes": round(total_seconds / 60, 1),
    }
