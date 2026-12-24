from app.schemas.mission import Exercise


def fallback_exercises(
    duration_seconds: int,
    allowed: dict,
) -> list[Exercise]:

    selected = [
        "shoulder_rolls",
        "gentle_walk",
        "breathing_break",
    ]

    durations = [
        30,
        duration_seconds - 60,
        30,
    ]

    return [
        Exercise(
            exercise_id=key,
            name=allowed[key]["name"],
            instructions=allowed[key]["instructions"],
            intensity=allowed[key]["intensity"],
            duration_seconds=seconds,
        )
        for key, seconds in zip(selected, durations)
    ]
