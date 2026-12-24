import secrets

from datetime import datetime, timedelta, timezone
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from app.api.dependencies import get_current_user
from app.core.clients import get_supabase


router = APIRouter(
    prefix="/api/squads",
    tags=["Squads"],
)


class SquadCreate(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
    )

    name: str = Field(min_length=2, max_length=40)
    target_minutes: int = Field(
        default=60,
        ge=5,
        le=10000,
    )


class SquadJoin(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
    )

    invite_code: str = Field(
        min_length=8,
        max_length=8,
        pattern=r"^[a-zA-Z0-9]+$",
    )


def require_profile(user_id: str):
    result = (
        get_supabase()
        .table("profiles")
        .select("id")
        .eq("id", user_id)
        .limit(1)
        .execute()
    )

    if not result.data:
        raise HTTPException(
            status_code=404,
            detail="Complete onboarding first",
        )


def require_membership(squad_id: str, user_id: str):
    result = (
        get_supabase()
        .table("squad_members")
        .select("*")
        .eq("squad_id", squad_id)
        .eq("user_id", user_id)
        .limit(1)
        .execute()
    )

    if not result.data:
        raise HTTPException(
            status_code=404,
            detail="Squad not found",
        )

    return result.data[0]


def read_squad(squad_id: str):
    result = (
        get_supabase()
        .table("squads")
        .select("*")
        .eq("id", squad_id)
        .limit(1)
        .execute()
    )

    if not result.data:
        raise HTTPException(
            status_code=404,
            detail="Squad not found",
        )

    return result.data[0]


def generate_invite_code():
    alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

    return "".join(
        secrets.choice(alphabet)
        for _ in range(8)
    )


def week_start():
    now = datetime.now(timezone.utc)

    return (
        now - timedelta(days=now.weekday())
    ).replace(
        hour=0,
        minute=0,
        second=0,
        microsecond=0,
    )


@router.post("", status_code=201)
def create_squad(
    payload: SquadCreate,
    user_id: str = Depends(get_current_user),
):
    require_profile(user_id)

    result = (
        get_supabase()
        .rpc(
            "create_squad_with_owner",
            {
                "p_user_id": user_id,
                "p_name": payload.name,
                "p_invite_code": generate_invite_code(),
                "p_target_minutes": payload.target_minutes,
            },
        )
        .execute()
    )

    return read_squad(str(result.data))


@router.post("/join")
def join_squad(
    payload: SquadJoin,
    user_id: str = Depends(get_current_user),
):
    require_profile(user_id)

    db = get_supabase()

    result = (
        db.table("squads")
        .select("*")
        .eq(
            "invite_code",
            payload.invite_code.upper(),
        )
        .limit(1)
        .execute()
    )

    if not result.data:
        raise HTTPException(
            status_code=404,
            detail="Invalid invitation code",
        )

    squad = result.data[0]

    (
        db.table("squad_members")
        .upsert(
            {
                "squad_id": squad["id"],
                "user_id": user_id,
            },
            on_conflict="squad_id,user_id",
            ignore_duplicates=True,
        )
        .execute()
    )

    return squad


@router.get("/me")
def my_squads(
    user_id: str = Depends(get_current_user),
):
    result = (
        get_supabase()
        .table("squad_members")
        .select("squad_id,squads(*)")
        .eq("user_id", user_id)
        .execute()
    )

    return {
        "squads": [
            row["squads"]
            for row in result.data
            if row.get("squads")
        ]
    }


@router.get("/{squad_id}")
def squad_details(
    squad_id: UUID,
    user_id: str = Depends(get_current_user),
):
    sid = str(squad_id)

    require_membership(sid, user_id)

    db = get_supabase()
    squad = read_squad(sid)
    start = week_start()

    members = (
        db.table("squad_members")
        .select("user_id,joined_at")
        .eq("squad_id", sid)
        .order("joined_at")
        .order("user_id")
        .execute()
    ).data

    contributions = []

    for index, member in enumerate(members):
        joined = datetime.fromisoformat(
            member["joined_at"].replace("Z", "+00:00")
        )

        effective_start = max(start, joined)

        total = 0
        offset = 0
        page_size = 500

        while True:
            workouts = (
                db.table("workout_sessions")
                .select("id,duration_seconds")
                .eq("user_id", member["user_id"])
                .gte(
                    "completed_at",
                    effective_start.isoformat(),
                )
                .order("id")
                .range(
                    offset,
                    offset + page_size - 1,
                )
                .execute()
            ).data

            total += sum(
                workout["duration_seconds"]
                for workout in workouts
            )

            if len(workouts) < page_size:
                break

            offset += page_size

        contributions.append({
            "label": (
                "You"
                if member["user_id"] == user_id
                else f"Member {index + 1}"
            ),
            "is_you": member["user_id"] == user_id,
            "is_owner": (
                member["user_id"] == squad["owner_id"]
            ),
            "seconds": total,
            "minutes": round(total / 60, 1),
        })

    total_seconds = sum(
        member["seconds"]
        for member in contributions
    )

    target_seconds = squad["target_minutes"] * 60

    return {
        "id": squad["id"],
        "name": squad["name"],
        "invite_code": squad["invite_code"],
        "is_owner": squad["owner_id"] == user_id,
        "target_minutes": squad["target_minutes"],
        "member_count": len(members),
        "total_seconds": total_seconds,
        "total_minutes": round(total_seconds / 60, 1),
        "remaining_minutes": round(
            max(0, target_seconds - total_seconds) / 60,
            1,
        ),
        "progress_percent": round(
            min(100, total_seconds / target_seconds * 100),
            1,
        ),
        "week_start": start.isoformat(),
        "week_end": (
            start + timedelta(days=7)
        ).isoformat(),
        "members": contributions,
    }


@router.delete("/{squad_id}/leave")
def leave_squad(
    squad_id: UUID,
    user_id: str = Depends(get_current_user),
):
    sid = str(squad_id)

    require_membership(sid, user_id)
    squad = read_squad(sid)

    if squad["owner_id"] == user_id:
        raise HTTPException(
            status_code=409,
            detail="Squad owners cannot leave yet",
        )

    (
        get_supabase()
        .table("squad_members")
        .delete()
        .eq("squad_id", sid)
        .eq("user_id", user_id)
        .execute()
    )

    return {"status": "left"}
