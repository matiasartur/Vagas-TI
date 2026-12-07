import logging
import os
import re

import requests

from app import http_client
from app.locations import Location, find_country, find_state_by_name, parse_location, with_default_country
from app.models import LEVEL_INTERNSHIP, LEVEL_JUNIOR, NOT_INFORMED, Job, location_fields
from app.text import mentions_senior_role, normalize

logger = logging.getLogger(__name__)

SOURCE_NAME = "GitHub"
ISSUES_URL = "https://api.github.com/repos/{repository}/issues"

LEVEL_LABELS_BY_REPOSITORY = {
    "frontendbr/vagas": ["Estágio", "Júnior"],
    "backend-br/vagas": ["Estagiário", "Júnior"],
}

LEVEL_BY_LABEL = {
    "estagio": LEVEL_INTERNSHIP,
    "estagiario": LEVEL_INTERNSHIP,
    "junior": LEVEL_JUNIOR,
}

WORKPLACE_BY_LABEL = {
    "remoto": "Remoto",
    "hibrido": "Híbrido",
    "presencial": "Presencial",
}


def build_headers() -> dict[str, str]:
    headers = {"Accept": "application/vnd.github+json"}
    token = os.getenv("GITHUB_TOKEN")

    if token:
        headers["Authorization"] = f"Bearer {token}"

    return headers


def read_label_names(issue: dict) -> list[str]:
    return [label["name"] for label in issue.get("labels", [])]


def find_workplace(label_names: list[str]) -> str:
    for label_name in label_names:
        workplace = WORKPLACE_BY_LABEL.get(normalize(label_name))
        if workplace:
            return workplace

    return NOT_INFORMED


def find_level(title: str, label_names: list[str]) -> str | None:
    levels = {LEVEL_BY_LABEL.get(normalize(label_name)) for label_name in label_names}

    if LEVEL_INTERNSHIP in levels:
        return LEVEL_INTERNSHIP

    if LEVEL_JUNIOR in levels and not mentions_senior_role(title):
        return LEVEL_JUNIOR

    return None


def read_title_location(title: str) -> str:
    match = re.match(r"^\s*\[([^\]]+)\]", title)
    return match.group(1) if match else ""


def complete_location_with_labels(location: Location, label_names: list[str]) -> Location:
    for label_name in label_names:
        location.state = location.state or find_state_by_name(label_name)
        location.country = location.country or find_country(label_name)

    return with_default_country(location)


def find_location(title: str, label_names: list[str]) -> Location:
    location = parse_location(read_title_location(title))
    return complete_location_with_labels(location, label_names)


def build_job(issue: dict) -> Job:
    title = issue.get("title", "").strip()
    label_names = read_label_names(issue)

    return Job(
        id=f"github-{issue['id']}",
        source=SOURCE_NAME,
        level=find_level(title, label_names),
        title=title,
        company="",
        **location_fields(find_location(title, label_names)),
        workplace=find_workplace(label_names),
        published_at=issue.get("created_at", ""),
        application_deadline=None,
        url=issue.get("html_url", ""),
        description=issue.get("body") or "",
    )


def is_pull_request(issue: dict) -> bool:
    return "pull_request" in issue


def fetch_labeled_jobs(repository_and_label: tuple[str, str]) -> list[Job]:
    repository, label = repository_and_label
    url = ISSUES_URL.format(repository=repository)
    params = {"state": "open", "labels": label, "per_page": 100}

    try:
        issues = http_client.get_json(url, params=params, headers=build_headers())
    except requests.RequestException as error:
        logger.warning("GitHub: falha ao buscar %s com a etiqueta %s: %s", repository, label, error)
        return []

    return [build_job(issue) for issue in issues if not is_pull_request(issue)]


def list_repository_label_pairs() -> list[tuple[str, str]]:
    return [
        (repository, label)
        for repository, level_labels in LEVEL_LABELS_BY_REPOSITORY.items()
        for label in level_labels
    ]


def fetch_jobs() -> list[Job]:
    return http_client.run_in_parallel(fetch_labeled_jobs, list_repository_label_pairs())
