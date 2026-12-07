import logging
import re

import requests
from bs4 import BeautifulSoup, Tag

from app import http_client
from app.locations import parse_location
from app.models import LEVEL_INTERNSHIP, LEVEL_JUNIOR, NOT_INFORMED, Job, location_fields
from app.text import mentions_internship, mentions_junior, mentions_senior_role, normalize

logger = logging.getLogger(__name__)

SOURCE_NAME = "Programathor"
BASE_URL = "https://programathor.com.br"
JOB_LIST_URL = f"{BASE_URL}/jobs"
MAX_PAGES_PER_LISTING = 3

LISTING_FILTERS = [
    {"contract_type": "Estágio"},
    {"expertise": "Júnior"},
]

ICON_COMPANY = "fa-briefcase"
ICON_LOCATION = "fa-map-marker-alt"
ICON_EXPERIENCE = "fa-chart-bar"
ICON_CONTRACT = "fa-file-alt"


def read_card_details(card_link: Tag) -> dict[str, str]:
    details = {}

    for detail in card_link.select(".cell-list-content-icon span"):
        icon = detail.find("i")
        if icon is None:
            continue

        for icon_class in icon.get("class", []):
            details[icon_class] = detail.get_text(strip=True)

    return details


def read_card_tags(card_link: Tag) -> list[str]:
    return [tag.get_text(strip=True) for tag in card_link.select(".tag-list")]


def extract_job_number(href: str) -> str:
    match = re.search(r"/jobs/(\d+)", href)
    return match.group(1) if match else href


def read_title(card_link: Tag) -> str:
    title_element = card_link.find("h3")

    for badge in title_element.find_all("span"):
        badge.decompose()

    return title_element.get_text(strip=True)


def guess_workplace(location: str) -> str:
    normalized_location = normalize(location)

    if "remoto" in normalized_location:
        return "Remoto"

    if "hibrido" in normalized_location:
        return "Híbrido"

    if "presencial" in normalized_location:
        return "Presencial"

    return NOT_INFORMED


def is_internship(title: str, contract: str) -> bool:
    return mentions_internship(contract) or mentions_internship(title)


def is_junior(title: str, experience: str) -> bool:
    if mentions_senior_role(title):
        return False

    return mentions_junior(experience) or mentions_junior(title)


def find_level(title: str, experience: str, contract: str) -> str | None:
    if is_internship(title, contract):
        return LEVEL_INTERNSHIP

    if is_junior(title, experience):
        return LEVEL_JUNIOR

    return None


def build_job(card_link: Tag) -> Job:
    href = card_link.get("href", "")
    title = read_title(card_link)
    details = read_card_details(card_link)
    location_text = details.get(ICON_LOCATION, "")
    experience = details.get(ICON_EXPERIENCE, "")
    contract = details.get(ICON_CONTRACT, "")
    card_text = " ".join([title, experience, contract, *read_card_tags(card_link)])

    return Job(
        id=f"programathor-{extract_job_number(href)}",
        source=SOURCE_NAME,
        level=find_level(title, experience, contract),
        title=title,
        company=details.get(ICON_COMPANY, ""),
        **location_fields(parse_location(location_text)),
        workplace=guess_workplace(location_text),
        published_at="",
        application_deadline=None,
        url=f"{BASE_URL}{href}",
        description=card_text,
    )


def extract_jobs(html: str) -> list[Job]:
    soup = BeautifulSoup(html, "html.parser")
    card_links = soup.select('.cell-list a[href^="/jobs/"]')
    return [build_job(card_link) for card_link in card_links if card_link.find("h3")]


def fetch_page(listing_filter: dict, page_number: int) -> list[Job]:
    params = {**listing_filter, "page": page_number}

    try:
        html = http_client.get_text(JOB_LIST_URL, params=params)
    except requests.RequestException as error:
        logger.warning("Programathor: falha ao buscar %s, página %s: %s", listing_filter, page_number, error)
        return []

    return extract_jobs(html)


def is_new_page(page_jobs: list[Job], collected_jobs: list[Job]) -> bool:
    collected_ids = {job.id for job in collected_jobs}
    return any(job.id not in collected_ids for job in page_jobs)


def scrape_listing(listing_filter: dict) -> list[Job]:
    jobs = []

    for page_number in range(1, MAX_PAGES_PER_LISTING + 1):
        page_jobs = fetch_page(listing_filter, page_number)
        if not is_new_page(page_jobs, jobs):
            break

        jobs.extend(page_jobs)

    return jobs


def scrape_jobs() -> list[Job]:
    return http_client.run_in_parallel(scrape_listing, LISTING_FILTERS)
