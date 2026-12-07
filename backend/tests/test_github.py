from app.sources.github import build_job, is_pull_request

ISSUE = {
    "id": 2412345678,
    "title": "[Remoto] Estágio na ANDA – Agência de Notícias de Direitos Animais",
    "html_url": "https://github.com/frontendbr/vagas/issues/9999",
    "created_at": "2026-06-17T18:00:05Z",
    "body": "Buscamos estudante com conhecimento em HTML, CSS e JavaScript.",
    "labels": [{"name": "Júnior"}, {"name": "Remoto"}, {"name": "Estágio"}],
}


def test_builds_job_from_issue():
    job = build_job(ISSUE)

    assert job.id == "github-2412345678"
    assert job.source == "GitHub"
    assert job.workplace == "Remoto"
    assert job.url == "https://github.com/frontendbr/vagas/issues/9999"
    assert "JavaScript" in job.description


def test_internship_label_wins_over_junior_label():
    assert build_job(ISSUE).level == "Estágio"


def test_backend_br_internship_label_is_recognized():
    issue = {**ISSUE, "labels": [{"name": "Estagiário"}]}

    assert build_job(issue).level == "Estágio"


def test_junior_label_gives_junior_level():
    issue = {
        **ISSUE,
        "title": "[Remoto] Dev java junior - DB1",
        "labels": [{"name": "CLT"}, {"name": "Júnior"}, {"name": "Java"}],
    }

    assert build_job(issue).level == "Júnior"


def test_junior_label_on_senior_title_is_discarded():
    issue = {**ISSUE, "title": "Tech Lead Python", "labels": [{"name": "Júnior"}]}

    assert build_job(issue).level is None


def test_workplace_label_with_accent_is_recognized():
    issue = {**ISSUE, "labels": [{"name": "Híbrido"}]}

    assert build_job(issue).workplace == "Híbrido"


def test_issue_without_body_and_labels():
    issue = {**ISSUE, "body": None, "labels": []}

    job = build_job(issue)

    assert job.description == ""
    assert job.workplace == "Não informado"
    assert job.level is None


def test_reads_location_from_title_brackets():
    issue = {**ISSUE, "title": "[Valinhos/SP] Desenvolvedor(a) Full-stack Júnior", "labels": []}

    job = build_job(issue)

    assert (job.city, job.state, job.country) == ("Valinhos", "São Paulo", "Brasil")


def test_language_label_go_is_not_read_as_goias():
    issue = {**ISSUE, "title": "[Remoto] Dev Go Júnior", "labels": [{"name": "Go"}, {"name": "Júnior"}]}

    job = build_job(issue)

    assert job.state == ""
    assert job.country == ""


def test_state_label_fills_missing_state():
    issue = {**ISSUE, "title": "[Remoto] Dev Júnior", "labels": [{"name": "Minas Gerais"}]}

    assert build_job(issue).state == "Minas Gerais"


def test_detects_pull_requests():
    assert is_pull_request({**ISSUE, "pull_request": {}}) is True
    assert is_pull_request(ISSUE) is False
