import os
import time
from pathlib import Path

import httpx
from dotenv import dotenv_values, load_dotenv
from supabase import create_client


ROOT = Path(__file__).resolve().parents[2]

load_dotenv(ROOT / "backend" / ".env")

frontend_env = dotenv_values(
    ROOT / "frontend" / ".env.local"
)

url = frontend_env.get("VITE_SUPABASE_URL")
key = frontend_env.get("VITE_SUPABASE_PUBLISHABLE_KEY")

if not url or not key:
    raise RuntimeError(
        "Frontend Supabase configuration is missing"
    )

if (
    key.startswith("sb_secret_")
    or key == os.environ["SUPABASE_SECRET_KEY"]
):
    raise RuntimeError(
        "Never use the backend secret key in the frontend"
    )

if url.rstrip("/") != os.environ["SUPABASE_URL"].rstrip("/"):
    raise RuntimeError(
        "Frontend and backend Supabase projects do not match"
    )

BASE_URL = "http://127.0.0.1:8000"

guest = create_client(url, key)

admin = create_client(
    os.environ["SUPABASE_URL"],
    os.environ["SUPABASE_SECRET_KEY"],
)

user_id = None

try:
    auth = guest.auth.sign_in_anonymously()

    if not auth.session or not auth.user:
        raise RuntimeError("Guest authentication failed")

    user_id = str(auth.user.id)

    headers = {
        "Authorization": f"Bearer {auth.session.access_token}"
    }

    print("[PASS] Anonymous authentication")

    with httpx.Client(timeout=30) as client:

        response = client.put(
            f"{BASE_URL}/api/profiles/me",
            headers=headers,
            json={
                "goal": "habit",
                "duration": 15,
                "location": "home",
            },
        )

        response.raise_for_status()
        print("[PASS] Profile saved")

        response = client.get(
            f"{BASE_URL}/api/profiles/me",
            headers=headers,
        )

        response.raise_for_status()

        assert response.json()["duration"] == 15
        assert response.json()["id"] == user_id

        print("[PASS] Profile retrieved")

        start = time.perf_counter()

        response = client.post(
            f"{BASE_URL}/api/missions/generate",
            headers=headers,
            json={
                "energy": "low",
                "comeback_reason": "busy",
            },
        )

        response.raise_for_status()

        mission = response.json()

        assert mission["duration_seconds"] == 300
        assert mission["intensity"] == "gentle"

        assert sum(
            item["duration_seconds"]
            for item in mission["exercises"]
        ) == 300

        print("[PASS] Mission generated and validated")
        print("Source:", mission["source"])
        print("Title:", mission["title"])
        print("Duration:", mission["duration_seconds"])
        print("AI latency:", mission["latency_ms"], "ms")
        print(
            "Total API latency:",
            round(time.perf_counter() - start, 2),
            "seconds",
        )

        saved = (
            admin.table("ai_missions")
            .select("*")
            .eq("id", mission["mission_id"])
            .eq("user_id", user_id)
            .execute()
        )

        assert len(saved.data) == 1

        print("[PASS] Mission persisted in Supabase")

        completion_payload = {
            "mission_id": mission["mission_id"],
        }

        for _ in range(2):
            response = client.post(
                f"{BASE_URL}/api/workouts/complete",
                headers=headers,
                json=completion_payload,
            )
            response.raise_for_status()

        print("[PASS] Workout completion")

        response = client.get(
            f"{BASE_URL}/api/workouts/stats",
            headers=headers,
        )
        response.raise_for_status()

        stats = response.json()

        assert stats["completed_sessions"] == 1
        assert stats["total_seconds"] == 300

        print("[PASS] Duplicate completion prevented")
        print("[PASS] Persistent workout statistics")

        response = client.get(
            f"{BASE_URL}/api/workouts/history",
            headers=headers,
        )
        response.raise_for_status()

        history = response.json()["workouts"]

        assert len(history) == 1
        assert history[0]["mission_id"] == mission["mission_id"]

        print("[PASS] Workout history retrieved")


        response = client.post(
            f"{BASE_URL}/api/missions/generate",
            headers=headers,
            json={
                "energy": "low",
                "needs_rest": True,
            },
        )

        response.raise_for_status()

        rest = response.json()

        assert rest["source"] == "rest"
        assert rest["duration_seconds"] == 0
        assert rest["exercises"] == []

        print("[PASS] Rest-day mission")

    print("\nEND-TO-END TEST: SUCCESS")

finally:
    if user_id:
        try:
            admin.auth.admin.delete_user(user_id)
            print("[PASS] Temporary test account removed")
        except Exception as exc:
            print(
                "[WARNING] Test cleanup failed:",
                type(exc).__name__,
            )
