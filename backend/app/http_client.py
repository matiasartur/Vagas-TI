import json
from concurrent.futures import ThreadPoolExecutor
from collections.abc import Callable, Iterable
from typing import Any
from urllib.parse import urlencode

import requests

from app.cache import TimedCache

REQUEST_HEADERS = {"User-Agent": "Mozilla/5.0 (compatible; estagio-ti-scraper/1.0)"}
REQUEST_TIMEOUT_SECONDS = 15
CACHE_SECONDS = 10 * 60
MAX_PARALLEL_REQUESTS_PER_SITE = 4

response_cache = TimedCache(CACHE_SECONDS)


def build_cache_key(url: str, params: dict | None) -> str:
    if not params:
        return url

    return f"{url}?{urlencode(params)}"


def download_text(url: str, params: dict | None, headers: dict | None) -> str:
    all_headers = {**REQUEST_HEADERS, **(headers or {})}
    response = requests.get(url, params=params, headers=all_headers, timeout=REQUEST_TIMEOUT_SECONDS)
    response.raise_for_status()
    return response.text


def get_text(url: str, params: dict | None = None, headers: dict | None = None) -> str:
    cache_key = build_cache_key(url, params)
    return response_cache.get_or_load(cache_key, lambda: download_text(url, params, headers))


def get_json(url: str, params: dict | None = None, headers: dict | None = None) -> Any:
    return json.loads(get_text(url, params, headers))


def run_in_parallel(task: Callable[[Any], list], items: Iterable[Any]) -> list:
    with ThreadPoolExecutor(max_workers=MAX_PARALLEL_REQUESTS_PER_SITE) as executor:
        results = executor.map(task, items)

    return [item for result in results for item in result]
