import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

from app.filters import build_searchable_text, filter_jobs
from app.job_search import collect_jobs_from_all_sources, remove_duplicates, sort_by_most_recent
from app.models import Job, serialize_job

SNAPSHOT_TOPICS = [
    "python",
    "java",
    "javascript",
    "react",
    "front-end",
    "back-end",
    "full stack",
    "dados",
    "analise de dados",
    "suporte",
    "infraestrutura",
    "redes",
    "mobile",
    "testes",
    "qa",
    "ux",
    "cloud",
    "devops",
    "seguranca da informacao",
    "inteligencia artificial",
]


def collect_entry_level_jobs() -> list[Job]:
    collected_jobs = remove_duplicates(collect_jobs_from_all_sources(SNAPSHOT_TOPICS))
    return sort_by_most_recent(filter_jobs(collected_jobs, keywords=[]))


def serialize_for_static_site(job: Job) -> dict:
    job_data = serialize_job(job)
    job_data["searchable_text"] = build_searchable_text(job)
    return job_data


def build_snapshot(jobs: list[Job]) -> dict:
    return {
        "gerado_em": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "total": len(jobs),
        "vagas": [serialize_for_static_site(job) for job in jobs],
    }


def write_snapshot(snapshot: dict, output_path: Path) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(snapshot, ensure_ascii=False), encoding="utf-8")


def parse_arguments() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Coleta as vagas e salva um JSON para o site estático.")
    parser.add_argument("destino", type=Path, help="Caminho do arquivo JSON, ex.: ../frontend/public/vagas.json")
    return parser.parse_args()


def main() -> None:
    arguments = parse_arguments()
    jobs = collect_entry_level_jobs()

    if not jobs:
        print("Nenhuma vaga coletada. O arquivo não foi atualizado.")
        sys.exit(1)

    write_snapshot(build_snapshot(jobs), arguments.destino)
    print(f"{len(jobs)} vagas salvas em {arguments.destino}")


if __name__ == "__main__":
    main()
