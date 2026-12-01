"""
Sliding-Window Rate Limiter for Sensitive API Endpoints.
Protects authentication routes from credential stuffing and brute-force abuse.
"""
import os
import threading
import time
from collections import defaultdict, deque
from typing import Deque, Dict
from fastapi import HTTPException, Request, status


class SlidingWindowRateLimiter:
    """Thread-safe in-memory sliding-window rate limiter keyed by client identifier."""

    def __init__(self, max_requests: int = 30, window_seconds: int = 60) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: Dict[str, Deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    def check(self, key: str, limit: int | None = None) -> None:
        """Record a request for `key` and raise HTTP 429 if the window limit is exceeded."""
        effective_limit = limit if limit is not None else self.max_requests
        if effective_limit <= 0:
            return

        now = time.monotonic()
        cutoff = now - self.window_seconds

        with self._lock:
            bucket = self._hits[key]
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()

            if len(bucket) >= effective_limit:
                retry_after = max(1, int(self.window_seconds - (now - bucket[0])))
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail="Too many authentication attempts. Please try again later.",
                    headers={"Retry-After": str(retry_after)},
                )

            bucket.append(now)

    def reset(self) -> None:
        """Clear all recorded rate-limit buckets (useful for isolated tests)."""
        with self._lock:
            self._hits.clear()


auth_rate_limiter = SlidingWindowRateLimiter(
    max_requests=int(os.getenv("AUTH_RATE_LIMIT_PER_MINUTE", "30")),
    window_seconds=60,
)


def enforce_auth_rate_limit(request: Request) -> None:
    """FastAPI dependency enforcing rate limits on authentication endpoints."""
    client_host = request.client.host if request.client else "unknown"
    forwarded_for = request.headers.get("x-forwarded-for")
    client_ip = forwarded_for.split(",")[0].strip() if forwarded_for else client_host
    auth_rate_limiter.check(f"{client_ip}:{request.url.path}")
