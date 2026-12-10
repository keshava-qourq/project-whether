"""A tiny in-process TTL cache shared by the weather service's provider calls.

NFR-001: repeated searches for the same popular city reuse one provider call
instead of making a fresh request every time, keeping the app within the
provider's free and rate limits. A process-local dict is enough: the backend
runs as a single app process in this deployment, and a cold cache after a
restart costs nothing worse than the first request after it paying for the
provider call again.
"""

import time

# "Short period": long enough that a user re-searching the same city, or the
# forecast and current-conditions views of one visit, share a single provider
# call, short enough that conditions never look stale for long.
DEFAULT_TTL_SECONDS = 600.0


class TTLCache[T]:
    """Maps a key to a value for `ttl_seconds`, after which it is a miss again."""

    def __init__(self, ttl_seconds: float = DEFAULT_TTL_SECONDS) -> None:
        self._ttl_seconds = ttl_seconds
        self._store: dict[object, tuple[float, T]] = {}

    def get(self, key: object) -> T | None:
        entry = self._store.get(key)
        if entry is None:
            return None
        expires_at, value = entry
        if expires_at < time.monotonic():
            del self._store[key]
            return None
        return value

    def set(self, key: object, value: T) -> None:
        self._store[key] = (time.monotonic() + self._ttl_seconds, value)

    def clear(self) -> None:
        """Test-only: drop every cached entry so a test starts from a clean cache."""
        self._store.clear()
