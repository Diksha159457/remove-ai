import asyncio

import pytest

from app.schemas.mission import (
    MissionRequest,
    GeneratedMission,
)
from app.services.context_builder import build_context
from app.services.exercise_catalog import allowed_exercises
from app.services.fallback import fallback_exercises
from app.guardrails.workout_safety import validate_mission
from app.agents.comeback_engine import generate_mission


def test_low_energy():
    result = build_context(
        MissionRequest(energy="low", duration=20)
    )
    assert result.duration_seconds == 300
    assert result.intensity == "gentle"


def test_tired_comeback():
    result = build_context(
        MissionRequest(
            comeback_reason="tired",
            duration=20,
        )
    )
    assert result.duration_seconds == 180


def test_long_break():
    result = build_context(
        MissionRequest(
            days_since_last_workout=10,
            duration=15,
            energy="high",
        )
    )
    assert result.duration_seconds == 300
    assert result.intensity == "gentle"


def test_normal_day():
    result = build_context(
        MissionRequest(duration=15)
    )
    assert result.duration_seconds == 900


def test_beginner_intensity():
    result = build_context(
        MissionRequest(
            energy="high",
            completed_sessions=0,
        )
    )
    assert result.intensity == "gentle"


def test_fallback_duration():
    allowed = allowed_exercises("gentle", "home")
    exercises = fallback_exercises(300, allowed)

    assert sum(
        item.duration_seconds for item in exercises
    ) == 300


def test_unknown_exercise_rejected():
    mission = GeneratedMission(
        exercises=[
            {
                "exercise_id": "unknown_exercise",
                "duration_seconds": 300,
            }
        ]
    )

    with pytest.raises(ValueError):
        validate_mission(
            mission,
            allowed_exercises("gentle", "home"),
            300,
        )


def test_wrong_duration_rejected():
    mission = GeneratedMission(
        exercises=[
            {
                "exercise_id": "gentle_walk",
                "duration_seconds": 60,
            }
        ]
    )

    with pytest.raises(ValueError):
        validate_mission(
            mission,
            allowed_exercises("gentle", "home"),
            300,
        )


def test_moderate_exercise_rejected_on_gentle_day():
    mission = GeneratedMission(
        exercises=[
            {
                "exercise_id": "wall_pushups",
                "duration_seconds": 300,
            }
        ]
    )

    with pytest.raises(ValueError):
        validate_mission(
            mission,
            allowed_exercises("gentle", "home"),
            300,
        )


def test_provider_failure(monkeypatch):
    def fail():
        raise RuntimeError("Simulated provider failure")

    monkeypatch.setattr(
        "app.agents.comeback_engine.get_groq",
        fail,
    )

    result = asyncio.run(
        generate_mission(MissionRequest())
    )

    assert result.source == "fallback"
    assert result.duration_seconds == 600


def test_rest_day():
    result = asyncio.run(
        generate_mission(
            MissionRequest(needs_rest=True)
        )
    )

    assert result.source == "rest"
    assert result.duration_seconds == 0
    assert result.exercises == []
