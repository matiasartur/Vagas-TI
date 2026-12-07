from app.filters import filter_jobs
from app.models import LEVEL_INTERNSHIP, LEVEL_JUNIOR, Job


def make_job(
    title: str,
    description: str = "",
    workplace: str = "Presencial",
    level: str | None = LEVEL_INTERNSHIP,
) -> Job:
    return Job(
        id=f"teste-{title}",
        source="Teste",
        level=level,
        title=title,
        company="Empresa Teste",
        city="São Paulo",
        state="São Paulo",
        country="Brasil",
        workplace=workplace,
        published_at="2026-12-01T00:00:00.000Z",
        application_deadline=None,
        url="https://exemplo.gupy.io/job/1",
        description=description,
    )


def test_ignores_jobs_without_entry_level():
    jobs = [make_job("Desenvolvedor Python Pleno", level=None)]

    assert filter_jobs(jobs, ["python"]) == []


def test_keeps_junior_jobs():
    jobs = [make_job("Desenvolvedor Python Júnior", level=LEVEL_JUNIOR)]

    assert len(filter_jobs(jobs, ["python"])) == 1


def test_matches_keyword_ignoring_accents_case_and_hyphens():
    jobs = [make_job("Estágio Desenvolvimento FRONTEND", "Vaga para programação web")]

    result = filter_jobs(jobs, ["front-end", "programacao"], match_all=True)

    assert result[0].matched_keywords == ["front-end", "programacao"]


def test_remote_keyword_matches_workplace():
    jobs = [make_job("Estágio em TI", workplace="Remoto")]

    assert len(filter_jobs(jobs, ["remoto"])) == 1


def test_remote_keyword_ignores_description_of_on_site_job():
    jobs = [make_job("Estágio em TI", "Não oferecemos trabalho remoto", workplace="Presencial")]

    assert filter_jobs(jobs, ["remoto"]) == []


def test_hybrid_keyword_matches_with_or_without_accent():
    jobs = [make_job("Estágio em TI", workplace="Híbrido")]

    assert len(filter_jobs(jobs, ["hibrido"])) == 1


def test_match_all_requires_every_keyword():
    jobs = [make_job("Estágio Python", "Back-end com Django")]

    assert filter_jobs(jobs, ["python", "react"], match_all=True) == []
    assert len(filter_jobs(jobs, ["python", "react"], match_all=False)) == 1


def test_without_keywords_returns_all_entry_level_jobs():
    jobs = [make_job("Estágio em Dados"), make_job("Analista Sênior", level=None)]

    assert len(filter_jobs(jobs, [])) == 1
