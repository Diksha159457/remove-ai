CATALOG = {
    "gentle_walk": {
        "name": "Gentle walking",
        "instructions": (
            "Walk at a comfortable pace on a clear, "
            "level surface."
        ),
        "intensity": "gentle",
    },
    "march_in_place": {
        "name": "March in place",
        "instructions": (
            "March slowly while maintaining balance. "
            "Keep your steps comfortable."
        ),
        "intensity": "gentle",
    },
    "shoulder_rolls": {
        "name": "Shoulder rolls",
        "instructions": (
            "Gently roll your shoulders forward and backward "
            "within a comfortable range."
        ),
        "intensity": "gentle",
    },
    "ankle_mobility": {
        "name": "Ankle mobility",
        "instructions": (
            "While seated, gently circle each ankle."
        ),
        "intensity": "gentle",
    },
    "side_steps": {
        "name": "Side steps",
        "instructions": (
            "Take small steps from side to side "
            "on a clear, stable surface."
        ),
        "intensity": "gentle",
    },
    "breathing_break": {
        "name": "Breathing break",
        "instructions": (
            "Sit or stand comfortably and breathe normally. "
            "Relax your shoulders."
        ),
        "intensity": "gentle",
    },
    "wall_pushups": {
        "name": "Wall push-ups",
        "instructions": (
            "Place your hands against a stable wall. "
            "Bend and straighten your arms slowly."
        ),
        "intensity": "moderate",
    },
    "brisk_walk": {
        "name": "Brisk walking",
        "instructions": (
            "Walk slightly faster while remaining able "
            "to speak comfortably."
        ),
        "intensity": "moderate",
    },
    "chair_sit_stand": {
        "name": "Chair sit-to-stand",
        "instructions": (
            "Use a stable chair. Stand up slowly and "
            "sit back down with control."
        ),
        "intensity": "moderate",
    },
}


def allowed_exercises(intensity, location):
    result = {}

    for key, exercise in CATALOG.items():
        if intensity == "gentle":
            if exercise["intensity"] != "gentle":
                continue

        if location == "outdoors":
            if key in {"wall_pushups", "chair_sit_stand"}:
                continue

        result[key] = exercise

    return result
