import asyncio
import math
import time

from collections import deque
from contextlib import asynccontextmanager
from threading import Lock

from fastapi import HTTPException


class MissionRateLimiter:

    def __init__(
        self,
        per_minute=10,
        per_day=100,
        global_per_minute=30,
        max_concurrent=5,
        max_users=10000,
        clock=time.monotonic,
    ):
        self.per_minute = per_minute
        self.per_day = per_day
        self.global_per_minute = global_per_minute
        self.max_users = max_users
        self.clock = clock

        self.users = {}
        self.global_requests = deque()
        self.lock = Lock()
        self.semaphore = asyncio.Semaphore(max_concurrent)
        self.last_cleanup = 0

    @staticmethod
    def reject(retry_after):
        raise HTTPException(
            status_code=429,
            detail="Too many requests. Please try again shortly.",
            headers={
                "Retry-After": str(
                    max(1, math.ceil(retry_after))
                )
            },
        )

    def check(self, user_id):
        now = self.clock()

        with self.lock:

            if now - self.last_cleanup >= 60:
                expired = [
                    uid
                    for uid, history in self.users.items()
                    if not history or now - history[-1] >= 86400
                ]

                for uid in expired:
                    del self.users[uid]

                self.last_cleanup = now

            while (
                self.global_requests
                and now - self.global_requests[0] >= 60
            ):
                self.global_requests.popleft()

            if len(self.global_requests) >= self.global_per_minute:
                self.reject(
                    60 - (now - self.global_requests[0])
                )

            if user_id not in self.users:
                if len(self.users) >= self.max_users:
                    self.reject(60)

                self.users[user_id] = deque()

            history = self.users[user_id]

            while history and now - history[0] >= 86400:
                history.popleft()

            if len(history) >= self.per_day:
                self.reject(86400 - (now - history[0]))

            recent = [
                timestamp
                for timestamp in history
                if now - timestamp < 60
            ]

            if len(recent) >= self.per_minute:
                self.reject(60 - (now - recent[0]))

            history.append(now)
            self.global_requests.append(now)

    @asynccontextmanager
    async def slot(self):
        try:
            await asyncio.wait_for(
                self.semaphore.acquire(),
                timeout=0.1,
            )
        except TimeoutError:
            self.reject(5)

        try:
            yield
        finally:
            self.semaphore.release()


mission_limiter = MissionRateLimiter()
