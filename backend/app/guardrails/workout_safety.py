from app.schemas.mission import GeneratedMission, Exercise


def validate_mission(
    mission: GeneratedMission,
    allowed: dict,
    expected_duration: int,
) -> list[Exercise]:

    total = sum(
        exercise.duration_seconds
        for exercise in mission.exercises
    )

    if total != expected_duration:
        raise ValueError("Mission duration mismatch")

    validated = []

    for item in mission.exercises:
        if item.exercise_id not in allowed:
            raise ValueError("Exercise not permitted")

        exercise = allowed[item.exercise_id]

        validated.append(
            Exercise(
                exercise_id=item.exercise_id,
                name=exercise["name"],
                instructions=exercise["instructions"],
                intensity=exercise["intensity"],
                duration_seconds=item.duration_seconds,
            )
        )

    return validated
