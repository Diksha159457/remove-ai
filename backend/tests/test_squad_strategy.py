from app.services.squad_strategy import build_squad_strategy


def strategy(**overrides):
    values = {
        "target_minutes": 60,
        "total_seconds": 1200,
        "member_count": 3,
        "days_remaining": 3,
        "preferred_minutes": 10,
        "energy": "medium",
    }
    values.update(overrides)
    return build_squad_strategy(**values)


def test_normal_allocation():
    assert strategy().suggested_minutes == 5


def test_low_energy():
    result = strategy(
        member_count=1,
        days_remaining=1,
        energy="low",
    )
    assert result.suggested_minutes == 5


def test_respect_preferred_duration():
    result = strategy(
        member_count=1,
        days_remaining=1,
        preferred_minutes=10,
    )
    assert result.suggested_minutes == 10


def test_rest_day():
    assert strategy(
        needs_rest=True
    ).suggested_minutes == 0


def test_goal_completed():
    assert strategy(
        total_seconds=3600
    ).suggested_minutes == 0


def test_goal_exceeded():
    result = strategy(total_seconds=7200)
    assert result.remaining_minutes == 0
    assert result.suggested_minutes == 0


def test_minimum_mission():
    result = strategy(total_seconds=3540)
    assert result.suggested_minutes == 3


def test_zero_members_and_days():
    result = strategy(
        member_count=0,
        days_remaining=0,
    )
    assert result.suggested_minutes == 10
