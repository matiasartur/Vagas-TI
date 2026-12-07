import re
from dataclasses import asdict
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from app.job_search import search_internships
from app.models import Job
from app.spreadsheet import COLUMNS, build_spreadsheet_bytes
from app.text import remove_accents

EXCEL_MEDIA_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
FRONTEND_BUILD_PATH = Path(__file__).resolve().parents[2] / "frontend" / "dist"
DEFAULT_FILE_NAME = "vagas_estagio_ti"

app = FastAPI(title="Scraper de Vagas de Estágio e Júnior em TI")


class SearchRequest(BaseModel):
    keywords: list[str] = []
    match_all: bool = False


class JobPayload(BaseModel):
    id: str
    source: str
    level: str | None = None
    title: str
    company: str = ""
    city: str = ""
    state: str = ""
    country: str = ""
    workplace: str = ""
    published_at: str = ""
    application_deadline: str | None = None
    url: str = ""
    matched_keywords: list[str] = []

    def to_job(self) -> Job:
        return Job(**self.model_dump(), description="")


class SpreadsheetRequest(BaseModel):
    vagas: list[JobPayload]
    colunas: list[str] = []
    incluir_resumo: bool = True
    nome_arquivo: str = DEFAULT_FILE_NAME


def serialize_job(job: Job) -> dict:
    job_data = asdict(job)
    job_data["location"] = job.location
    del job_data["description"]
    return job_data


def build_safe_file_name(requested_name: str) -> str:
    ascii_name = remove_accents(requested_name).strip().replace(" ", "_")
    safe_name = re.sub(r"[^A-Za-z0-9_-]", "", ascii_name)
    return f"{safe_name or DEFAULT_FILE_NAME}.xlsx"


@app.post("/api/vagas/buscar")
def search_jobs(search: SearchRequest) -> dict:
    jobs = search_internships(search.keywords, search.match_all)

    return {
        "total": len(jobs),
        "vagas": [serialize_job(job) for job in jobs],
    }


@app.get("/api/planilha/colunas")
def list_spreadsheet_columns() -> list[dict]:
    return [{"key": column.key, "title": column.title} for column in COLUMNS]


@app.post("/api/planilha")
def create_spreadsheet(request: SpreadsheetRequest) -> Response:
    jobs = [payload.to_job() for payload in request.vagas]
    content = build_spreadsheet_bytes(jobs, request.colunas, request.incluir_resumo)
    file_name = build_safe_file_name(request.nome_arquivo)

    return Response(
        content=content,
        media_type=EXCEL_MEDIA_TYPE,
        headers={"Content-Disposition": f'attachment; filename="{file_name}"'},
    )


def serve_frontend_build() -> None:
    if not FRONTEND_BUILD_PATH.exists():
        print("Front não encontrado. Rode 'npm run build' na pasta frontend para servir o site por aqui.")
        return

    app.mount("/", StaticFiles(directory=FRONTEND_BUILD_PATH, html=True), name="frontend")


serve_frontend_build()
