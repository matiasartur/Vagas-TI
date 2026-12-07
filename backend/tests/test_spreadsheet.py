from io import BytesIO

from openpyxl import load_workbook

from app.models import Job
from app.spreadsheet import build_spreadsheet_bytes


def make_job(title: str, level: str = "Estágio", state: str = "São Paulo") -> Job:
    return Job(
        id=f"teste-{title}",
        source="Gupy",
        level=level,
        title=title,
        company="Empresa Teste",
        city="Campinas",
        state=state,
        country="Brasil",
        workplace="Remoto",
        published_at="2026-12-01T00:00:00.000Z",
        application_deadline=None,
        url="https://exemplo.gupy.io/job/1",
        description="",
        matched_keywords=["python"],
    )


def open_workbook(content: bytes):
    return load_workbook(BytesIO(content))


def test_creates_jobs_and_summary_sheets():
    workbook = open_workbook(build_spreadsheet_bytes([make_job("Estágio Python")]))

    assert workbook.sheetnames == ["Vagas", "Resumo"]


def test_writes_only_selected_columns_in_original_order():
    content = build_spreadsheet_bytes([make_job("Estágio Python")], column_keys=["url", "title"])
    sheet = open_workbook(content)["Vagas"]

    assert [cell.value for cell in sheet[1]] == ["Vaga", "Link"]
    assert sheet["A2"].value == "Estágio Python"


def test_link_column_shows_text_with_hyperlink():
    content = build_spreadsheet_bytes([make_job("Estágio Python")], column_keys=["url"])
    link_cell = open_workbook(content)["Vagas"]["A2"]

    assert link_cell.value == "Abrir vaga"
    assert link_cell.hyperlink.target == "https://exemplo.gupy.io/job/1"


def test_summary_can_be_skipped():
    workbook = open_workbook(build_spreadsheet_bytes([make_job("Estágio Python")], include_summary=False))

    assert workbook.sheetnames == ["Vagas"]


def test_summary_counts_jobs_by_level():
    jobs = [make_job("A"), make_job("B"), make_job("C", level="Júnior")]
    summary = open_workbook(build_spreadsheet_bytes(jobs))["Resumo"]
    rows = [tuple(row) for row in summary.iter_rows(values_only=True)]

    assert ("Total de vagas", 3) in rows
    assert ("Estágio", 2) in rows
    assert ("Júnior", 1) in rows
