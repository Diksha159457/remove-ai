"""Adaptive, non-competitive squad contribution planning."""

import math
from dataclasses import dataclass


@dataclass(frozen=True)
class SquadStrategy:
    suggested_minutes: int
    remaining_minutes: float
    days_remaining: int
    message: str


def build_squad_strategy(
    target_minutes: int,
    total_seconds: int,
    member_count: int,
    days_remaining: int,
    preferred_minutes: int,
    energy: str,
    needs_rest: bool = False,
) -> SquadStrategy:

    remaining = max(
        0,
        target_minutes - total_seconds / 60,
    )

    days = max(1, days_remaining)
    members = max(1, member_count)

    if needs_rest:
        return SquadStrategy(
            suggested_minutes=0,
            remaining_minutes=remaining,
            days_remaining=days,
            message="Rest is always an option. Your progress is preserved.",
        )

    if remaining == 0:
        return SquadStrategy(
            suggested_minutes=0,
            remaining_minutes=0,
            days_remaining=days,
            message="Your squad reached its weekly goal. Move only if you want to.",
        )

    daily_share = math.ceil(
        remaining / (members * days)
    )

    duration = min(
        preferred_minutes,
        max(3, daily_share),
    )

    if energy == "low":
        duration = min(duration, 5)

    return SquadStrategy(
        suggested_minutes=duration,
        remaining_minutes=round(remaining, 1),
        days_remaining=days,
        message=(
            f"A {duration}-minute mission can help your "
            "squad move forward at your own pace."
        ),
    )
