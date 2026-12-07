import threading
import time
from collections.abc import Callable
from typing import Any


class TimedCache:
    def __init__(self, seconds_to_live: int):
        self.seconds_to_live = seconds_to_live
        self.entries: dict[str, tuple[float, Any]] = {}
        self.lock = threading.Lock()

    def read(self, key: str) -> Any | None:
        with self.lock:
            entry = self.entries.get(key)

        if entry is None:
            return None

        expires_at, value = entry
        if time.monotonic() > expires_at:
            return None

        return value

    def save(self, key: str, value: Any) -> None:
        expires_at = time.monotonic() + self.seconds_to_live

        with self.lock:
            self.entries[key] = (expires_at, value)

    def get_or_load(self, key: str, load: Callable[[], Any]) -> Any:
        cached_value = self.read(key)
        if cached_value is not None:
            return cached_value

        value = load()
        self.save(key, value)
        return value
