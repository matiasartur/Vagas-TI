import json

from app.export_jobs import build_snapshot, write_snapshot
from app.models import Job


def make_job() -> Job:
    return Job(
        id="gupy-1",
        source="Gupy",
        level="Estágio",
        title="Estágio Front-End",
        company="Empresa Teste",
        city="Recife",
        state="Pernambuco",
        country="Brasil",
        workplace="Remoto",
        published_at="2026-12-01T00:00:00.000Z",
        application_deadline=None,
        url="https://exemplo.gupy.io/job/1",
        description="Vaga com React e TypeScript",
    )


def test_snapshot_has_searchable_text_instead_of_description():
    job_data = build_snapshot([make_job()])["vagas"][0]

    assert "description" not in job_data
    assert "react" in job_data["searchable_text"]
    assert "frontend" in job_data["searchable_text"]
    assert job_data["location"] == "Recife, Pernambuco, Brasil"


def test_snapshot_records_total_and_generation_time():
    snapshot = build_snapshot([make_job(), make_job()])

    assert snapshot["total"] == 2
    assert snapshot["gerado_em"].endswith("+00:00")


def test_writes_snapshot_as_utf8_json(tmp_path):
    output_path = tmp_path / "publico" / "vagas.json"

    write_snapshot(build_snapshot([make_job()]), output_path)

    saved = json.loads(output_path.read_text(encoding="utf-8"))
    assert saved["vagas"][0]["title"] == "Estágio Front-End"
