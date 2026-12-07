import argparse

from app.job_search import SPREADSHEET_PATH, search_and_save


def parse_arguments() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Busca vagas de estágio e júnior em TI na Gupy, no Programathor e no GitHub e salva numa planilha.")
    parser.add_argument("palavras", nargs="*", help="Palavras-chave, ex.: python react remoto")
    parser.add_argument("--todas", action="store_true", help="Exige que a vaga tenha todas as palavras-chave")
    return parser.parse_args()


def main() -> None:
    arguments = parse_arguments()

    print("Buscando vagas... isso pode levar alguns segundos.")
    jobs = search_and_save(arguments.palavras, arguments.todas)

    for job in jobs:
        print(f"- [{job.source} | {job.level}] {job.title} | {job.company} | {job.workplace} | {job.url}")

    print(f"\n{len(jobs)} vagas salvas em {SPREADSHEET_PATH}")


if __name__ == "__main__":
    main()
