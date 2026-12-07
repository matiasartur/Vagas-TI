from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from app.filters import filter_jobs
from app.models import Job
from app.sources import github, gupy, programathor
from app.spreadsheet import save_spreadsheet

BASE_SEARCH_TERMS = [
    "estagio ti",
    "estagio tecnologia",
    "estagio desenvolvedor",
    "estagio programacao",
    "estagio software",
    "estagio sistemas",
]

SPREADSHEET_PATH = Path(__file__).resolve().parent.parent / "planilhas" / "vagas_estagio_ti.xlsx"


def clean_keywords(keywords: list[str]) -> list[str]:
    stripped = [keyword.strip() for keyword in keywords]
    return list(dict.fromkeys(keyword for keyword in stripped if keyword))


def build_gupy_search_terms(keywords: list[str]) -> list[str]:
    keyword_terms = [f"estagio {keyword}" for keyword in keywords]
    return list(dict.fromkeys(BASE_SEARCH_TERMS + keyword_terms))


def collect_jobs_from_all_sources(keywords: list[str]) -> list[Job]:
    with ThreadPoolExecutor(max_workers=3) as executor:
        gupy_jobs = executor.submit(gupy.scrape_jobs, build_gupy_search_terms(keywords))
        programathor_jobs = executor.submit(programathor.scrape_jobs)
        github_jobs = executor.submit(github.fetch_jobs)

        return [*gupy_jobs.result(), *programathor_jobs.result(), *github_jobs.result()]


def remove_duplicates(jobs: list[Job]) -> list[Job]:
    jobs_by_id = {job.id: job for job in jobs}
    return list(jobs_by_id.values())


def sort_by_most_recent(jobs: list[Job]) -> list[Job]:
    return sorted(jobs, key=lambda job: job.published_at, reverse=True)


def search_internships(keywords: list[str], match_all: bool = False) -> list[Job]:
    cleaned_keywords = clean_keywords(keywords)

    collected_jobs = remove_duplicates(collect_jobs_from_all_sources(cleaned_keywords))
    filtered_jobs = filter_jobs(collected_jobs, cleaned_keywords, match_all)
    return sort_by_most_recent(filtered_jobs)


def search_and_save(keywords: list[str], match_all: bool = False) -> list[Job]:
    jobs = search_internships(keywords, match_all)
    save_spreadsheet(jobs, SPREADSHEET_PATH)
    return jobs
