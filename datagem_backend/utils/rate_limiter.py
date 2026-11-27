import time
import threading
from typing import Dict, List, Optional
from fastapi import Request, HTTPException, status

class SlidingWindowRateLimiter:
    """
    Thread-safe in-memory sliding-window rate limiter.
    Maintains timestamp buckets per client key and purges stale records.
    """
    def __init__(self):
        self._lock = threading.Lock()
        self._requests: Dict[str, List[float]] = {}
        self._last_clean = time.time()

    def _cleanup_stale(self, now: float, max_window: float = 900.0):
        # Periodically purge keys that haven't been touched in over max_window
        if now - self._last_clean > 60.0:
            stale_keys = []
            for key, timestamps in self._requests.items():
                if not timestamps or (now - timestamps[-1] > max_window):
                    stale_keys.append(key)
            for key in stale_keys:
                self._requests.pop(key, None)
            self._last_clean = now

    def check_rate_limit(self, key: str, max_requests: int, window_seconds: float) -> bool:
        now = time.time()
        with self._lock:
            self._cleanup_stale(now, max_window=window_seconds * 2)
            timestamps = self._requests.get(key, [])
            cutoff = now - window_seconds
            
            # Keep only timestamps within window
            valid_timestamps = [t for t in timestamps if t > cutoff]
            if len(valid_timestamps) >= max_requests:
                self._requests[key] = valid_timestamps
                return False
            
            valid_timestamps.append(now)
            self._requests[key] = valid_timestamps
            return True

    def get_retry_after(self, key: str, window_seconds: float) -> int:
        now = time.time()
        with self._lock:
            timestamps = self._requests.get(key, [])
            if not timestamps:
                return 1
            oldest = timestamps[0]
            retry = int(window_seconds - (now - oldest))
            return max(1, retry)

limiter = SlidingWindowRateLimiter()

def get_client_ip(request: Request) -> str:
    # Prefer Cloudflare / Railway / Reverse-proxy header if available
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    real_ip = request.headers.get("x-real-ip")
    if real_ip:
        return real_ip.strip()
    return request.client.host if request.client else "unknown"

def enforce_rate_limit(request: Request, key_prefix: str, max_requests: int, window_seconds: int):
    client_ip = get_client_ip(request)
    limit_key = f"{key_prefix}:{client_ip}"
    allowed = limiter.check_rate_limit(limit_key, max_requests=max_requests, window_seconds=window_seconds)
    if not allowed:
        retry_after = limiter.get_retry_after(limit_key, window_seconds)
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Rate limit exceeded. Too many requests for {key_prefix}. Please wait {retry_after} seconds.",
            headers={"Retry-After": str(retry_after)}
        )
