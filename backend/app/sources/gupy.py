import json
import logging
from urllib.parse import quote

import requests
from bs4 import BeautifulSoup

from app import http_client
from app.locations import build_location
from app.models import LEVEL_INTERNSHIP, NOT_INFORMED, Job, location_fields
from app.text import mentions_internship

logger = logging.getLogger(__name__)

SOURCE_NAME = "Gupy"
SEARCH_URL = "https://portal.gupy.io/job-search/term={term}"
INTERNSHIP_TYPE = "vacancy_type_internship"

WORKPLACE_LABELS = {
    "remote": "Remoto",
    "hybrid": "Híbrido",
    "on-site": "Presencial",
}


def extract_raw_jobs(html: str) -> list[dict]:
    soup = BeautifulSoup(html, "html.parser")
    data_script = soup.find("script", id="__NEXT_DATA__")

    if data_script is None or not data_script.string:
        return []

    page_data = json.loads(data_script.string)
    page_props = page_data.get("props", {}).get("pageProps", {})
    job_list = page_props.get("initialJobList") or {}
    return job_list.get("data", [])


def is_internship(raw_job: dict) -> bool:
    if raw_job.get("type") == INTERNSHIP_TYPE:
        return True

    return mentions_internship(raw_job.get("name", ""))


def find_level(raw_job: dict) -> str | None:
    return LEVEL_INTERNSHIP if is_internship(raw_job) else None


def build_job(raw_job: dict) -> Job:
    workplace_type = raw_job.get("workplaceType", "")
    location = build_location(raw_job.get("city") or "", raw_job.get("state") or "")

    return Job(
        id=f"gupy-{raw_job['id']}",
        source=SOURCE_NAME,
        level=find_level(raw_job),
        title=raw_job.get("name", "").strip(),
        company=raw_job.get("careerPageName", "").strip(),
        **location_fields(location),
        workplace=WORKPLACE_LABELS.get(workplace_type, NOT_INFORMED),
        published_at=raw_job.get("publishedDate", ""),
        application_deadline=raw_job.get("applicationDeadline"),
        url=raw_job.get("jobUrl", ""),
        description=raw_job.get("description", ""),
    )


def scrape_term(term: str) -> list[Job]:
    url = SEARCH_URL.format(term=quote(term))

    try:
        html = http_client.get_text(url)
    except requests.RequestException as error:
        logger.warning("Gupy: falha ao buscar o termo '%s': %s", term, error)
        return []

    return [build_job(raw_job) for raw_job in extract_raw_jobs(html)]


def scrape_jobs(search_terms: list[str]) -> list[Job]:
    return http_client.run_in_parallel(scrape_term, search_terms)
