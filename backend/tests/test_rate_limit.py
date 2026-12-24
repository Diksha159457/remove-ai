import asyncio

import pytest

from fastapi import HTTPException

from app.core.rate_limit import MissionRateLimiter


def test_normal_requests_allowed():
    limiter = MissionRateLimiter()

    for _ in range(10):
        limiter.check("user-a")


def test_user_minute_limit():
    limiter = MissionRateLimiter()

    for _ in range(10):
        limiter.check("user-a")

    with pytest.raises(HTTPException) as exc:
        limiter.check("user-a")

    assert exc.value.status_code == 429
    assert "Retry-After" in exc.value.headers


def test_independent_users():
    limiter = MissionRateLimiter()

    for _ in range(10):
        limiter.check("user-a")

    limiter.check("user-b")


def test_global_limit():
    limiter = MissionRateLimiter(
        global_per_minute=3
    )

    for i in range(3):
        limiter.check(f"user-{i}")

    with pytest.raises(HTTPException) as exc:
        limiter.check("another-user")

    assert exc.value.status_code == 429


def test_minute_window_expires():
    now = [100.0]

    limiter = MissionRateLimiter(
        per_minute=2,
        clock=lambda: now[0],
    )

    limiter.check("user-a")
    limiter.check("user-a")

    now[0] += 61

    limiter.check("user-a")


def test_daily_limit():
    now = [100.0]

    limiter = MissionRateLimiter(
        per_minute=10,
        per_day=2,
        clock=lambda: now[0],
    )

    limiter.check("user-a")

    now[0] += 61

    limiter.check("user-a")

    now[0] += 61

    with pytest.raises(HTTPException) as exc:
        limiter.check("user-a")

    assert exc.value.status_code == 429


def test_daily_window_expires():
    now = [100.0]

    limiter = MissionRateLimiter(
        per_day=1,
        clock=lambda: now[0],
    )

    limiter.check("user-a")

    now[0] += 86401

    limiter.check("user-a")


def test_concurrency_limit():
    async def run():
        limiter = MissionRateLimiter(
            max_concurrent=1
        )

        async with limiter.slot():
            with pytest.raises(HTTPException) as exc:
                async with limiter.slot():
                    pass

            assert exc.value.status_code == 429

        async with limiter.slot():
            pass

    asyncio.run(run())


def test_bounded_user_storage():
    limiter = MissionRateLimiter(max_users=1)

    limiter.check("user-a")

    with pytest.raises(HTTPException) as exc:
        limiter.check("user-b")

    assert exc.value.status_code == 429
