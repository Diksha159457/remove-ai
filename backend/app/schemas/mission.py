from typing import Literal

from pydantic import BaseModel, Field, ConfigDict


Goal = Literal["habit", "strength", "energy"]
Energy = Literal["low", "medium", "high"]
Location = Literal["home", "gym", "outdoors"]
ComebackReason = Literal["busy", "tired", "bored", "break"]
Intensity = Literal["gentle", "moderate"]


class MissionRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    goal: Goal = "habit"
    energy: Energy = "medium"
    location: Location = "home"

    duration: int = Field(default=10, ge=3, le=20)

    comeback_reason: ComebackReason | None = None

    days_since_last_workout: int | None = Field(
        default=None,
        ge=0,
        le=3650,
    )

    completed_sessions: int = Field(default=0, ge=0)

    needs_rest: bool = False


class ExerciseSelection(BaseModel):
    model_config = ConfigDict(extra="forbid")

    exercise_id: str = Field(min_length=1, max_length=50)
    duration_seconds: int = Field(ge=15, le=1200)


class GeneratedMission(BaseModel):
    model_config = ConfigDict(extra="forbid")

    exercises: list[ExerciseSelection] = Field(
        min_length=1,
        max_length=12,
    )


class Exercise(BaseModel):
    exercise_id: str
    name: str
    instructions: str
    duration_seconds: int
    intensity: Intensity


class MissionResponse(BaseModel):
    title: str
    description: str

    duration_seconds: int
    intensity: Intensity

    exercises: list[Exercise]

    source: Literal["ai", "fallback", "rest"]

    model: str | None = None
    latency_ms: int = 0

    input_tokens: int | None = None
    output_tokens: int | None = None

    adaptation_reason: str
    safety_note: str
