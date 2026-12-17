"""Short in-memory cache for question-bank counts.

Counting the 90k+ question bank by subject and topic runs on most student pages, but
the bank only changes when an admin imports or publishes. Each server instance keeps
the counts for five minutes, so a student sees new questions at most five minutes late.
"""

import time
from collections.abc import Awaitable, Callable
from typing import Any

TTL_SECONDS = 300
_store: dict[tuple, tuple[float, Any]] = {}


async def get(key: tuple, load: Callable[[], Awaitable[Any]]) -> Any:
    hit = _store.get(key)
    now = time.monotonic()
    if hit is not None and now - hit[0] < TTL_SECONDS:
        return hit[1]
    value = await load()
    _store[key] = (now, value)
    return value


def clear() -> None:
    _store.clear()
