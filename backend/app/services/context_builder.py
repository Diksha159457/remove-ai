from dataclasses import dataclass

from app.schemas.mission import MissionRequest, Intensity


@dataclass(frozen=True)
class Adaptation:
    title: str
    description: str
    duration_seconds: int
    intensity: Intensity
    reason: str


def build_context(request: MissionRequest) -> Adaptation:
    duration = request.duration
    intensity = "gentle"

    title = "Daily momentum"
    description = "Move comfortably at your own pace."
    reason = "Based on your available time and energy."

    if request.energy == "high":
        intensity = "moderate"

    if request.energy == "low":
        duration = min(duration, 5)
        title = "Gentle reset"
        description = "A little movement is enough today."
        reason = "Reduced duration for low energy."

    if request.comeback_reason == "busy":
        duration = min(duration, 5)
        intensity = "gentle"
        title = "Micro comeback"
        reason = "A shorter mission for your busy schedule."

    elif request.comeback_reason == "tired":
        duration = min(duration, 3)
        intensity = "gentle"
        title = "Recovery reset"
        reason = "Reduced effort after feeling tired."

    elif request.comeback_reason == "bored":
        title = "Switch it up"
        reason = "A varied movement sequence for a fresh start."

    elif request.comeback_reason == "break":
        duration = min(duration, 5)
        intensity = "gentle"
        title = "Welcome back"
        reason = "A gradual return after taking a break."

    if (
        request.days_since_last_workout is not None
        and request.days_since_last_workout >= 7
    ):
        duration = min(duration, 5)
        intensity = "gentle"
        title = "Welcome back"
        reason += " A longer break calls for a gradual return."

    if request.completed_sessions == 0:
        intensity = "gentle"

    return Adaptation(
        title=title,
        description=description,
        duration_seconds=duration * 60,
        intensity=intensity,
        reason=reason,
    )
