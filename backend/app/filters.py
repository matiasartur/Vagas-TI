from dataclasses import replace

from app.models import Job
from app.text import compact


WORKPLACE_KEYWORDS = {"remoto", "hibrido", "presencial"}


def build_searchable_text(job: Job) -> str:
    return compact(f"{job.title} {job.description}")


def keyword_matches(job: Job, compact_keyword: str, searchable_text: str) -> bool:
    if not compact_keyword:
        return False

    if compact_keyword in WORKPLACE_KEYWORDS:
        return compact_keyword == compact(job.workplace)

    return compact_keyword in searchable_text


def find_matched_keywords(job: Job, keywords: list[str]) -> list[str]:
    searchable_text = build_searchable_text(job)

    return [
        keyword
        for keyword in keywords
        if keyword_matches(job, compact(keyword), searchable_text)
    ]


def has_enough_matches(matched: list[str], keywords: list[str], match_all: bool) -> bool:
    if match_all:
        return len(matched) == len(keywords)

    return len(matched) > 0


def filter_jobs(jobs: list[Job], keywords: list[str], match_all: bool = False) -> list[Job]:
    entry_level_jobs = [job for job in jobs if job.level is not None]

    if not keywords:
        return entry_level_jobs

    filtered = []

    for job in entry_level_jobs:
        matched = find_matched_keywords(job, keywords)
        if has_enough_matches(matched, keywords, match_all):
            filtered.append(replace(job, matched_keywords=matched))

    return filtered
