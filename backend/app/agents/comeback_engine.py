import asyncio
import json
import logging
import time

from app.core.clients import get_groq
from app.core.config import get_settings

from app.schemas.mission import (
    MissionRequest,
    MissionResponse,
    GeneratedMission,
)

from app.services.context_builder import build_context
from app.services.exercise_catalog import allowed_exercises
from app.services.fallback import fallback_exercises
from app.guardrails.workout_safety import validate_mission
from app.agents.prompts import SYSTEM_PROMPT


logger = logging.getLogger(__name__)

SAFETY_NOTE = (
    "Move within your comfort. Stop if you experience "
    "pain, dizziness or unusual breathlessness. "
    "Rest is always an option."
)


async def generate_mission(
    request: MissionRequest,
) -> MissionResponse:

    start = time.perf_counter()

    if request.needs_rest:
        return MissionResponse(
            title="Rest day",
            description="Taking time to rest counts too.",
            duration_seconds=0,
            intensity="gentle",
            exercises=[],
            source="rest",
            adaptation_reason="You indicated that you need rest.",
            safety_note=SAFETY_NOTE,
        )

    context = build_context(request)

    allowed = allowed_exercises(
        context.intensity,
        request.location,
    )

    source = "fallback"
    model = None
    input_tokens = None
    output_tokens = None

    try:
        settings = get_settings()

        payload = {
            "user_context": request.model_dump(),
            "required_duration_seconds": (
                context.duration_seconds
            ),
            "intensity": context.intensity,
            "allowed_exercises": allowed,
        }

        response = await asyncio.wait_for(
            get_groq().chat.completions.create(
                model=settings.groq_model,
                messages=[
                    {
                        "role": "system",
                        "content": SYSTEM_PROMPT,
                    },
                    {
                        "role": "user",
                        "content": json.dumps(payload),
                    },
                ],
                reasoning_effort="low",
                response_format={"type": "json_object"},
                max_completion_tokens=2048,
            ),
            timeout=settings.ai_timeout_seconds,
        )

        model = response.model

        if response.usage:
            input_tokens = response.usage.prompt_tokens
            output_tokens = response.usage.completion_tokens

        generated = GeneratedMission.model_validate_json(
            response.choices[0].message.content or ""
        )

        exercises = validate_mission(
            generated,
            allowed,
            context.duration_seconds,
        )

        source = "ai"

    except Exception as exc:
        logger.warning(
            "AI mission fallback: %s",
            type(exc).__name__,
        )

        exercises = fallback_exercises(
            context.duration_seconds,
            allowed,
        )

    return MissionResponse(
        title=context.title,
        description=context.description,
        duration_seconds=context.duration_seconds,
        intensity=context.intensity,
        exercises=exercises,
        source=source,
        model=model,
        latency_ms=int(
            (time.perf_counter() - start) * 1000
        ),
        input_tokens=input_tokens,
        output_tokens=output_tokens,
        adaptation_reason=context.reason,
        safety_note=SAFETY_NOTE,
    )
