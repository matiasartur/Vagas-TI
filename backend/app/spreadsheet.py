from collections import Counter
from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime
from io import BytesIO
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.worksheet.worksheet import Worksheet

from app.models import NOT_INFORMED, Job

BRAND_COLOR = "5B3FD9"
ZEBRA_COLOR = "F3F0FE"
LINK_COLOR = "4A2FC4"

HEADER_FONT = Font(bold=True, color="FFFFFF")
HEADER_FILL = PatternFill(start_color=BRAND_COLOR, end_color=BRAND_COLOR, fill_type="solid")
ZEBRA_FILL = PatternFill(start_color=ZEBRA_COLOR, end_color=ZEBRA_COLOR, fill_type="solid")
LINK_FONT = Font(color=LINK_COLOR, underline="single", bold=True)
TITLE_FONT = Font(bold=True, size=16, color=BRAND_COLOR)
SECTION_FONT = Font(bold=True, size=12, color=BRAND_COLOR)
MUTED_FONT = Font(italic=True, color="6B6785")

LINK_TEXT = "Abrir vaga"
HEADER_ROW_HEIGHT = 24


def format_date(iso_date: str | None) -> str:
    if not iso_date:
        return ""

    parsed = datetime.fromisoformat(iso_date.replace("Z", "+00:00"))
    return parsed.strftime("%d/%m/%Y")


@dataclass(frozen=True)
class Column:
    key: str
    title: str
    width: int
    read_value: Callable[[Job], str]


COLUMNS = [
    Column("source", "Fonte", 14, lambda job: job.source),
    Column("level", "Nível", 10, lambda job: job.level or ""),
    Column("title", "Vaga", 50, lambda job: job.title),
    Column("company", "Empresa", 30, lambda job: job.company),
    Column("city", "Cidade", 20, lambda job: job.city),
    Column("state", "Estado", 20, lambda job: job.state),
    Column("country", "País", 12, lambda job: job.country),
    Column("workplace", "Modelo", 14, lambda job: job.workplace),
    Column("keywords", "Palavras-chave", 28, lambda job: ", ".join(job.matched_keywords)),
    Column("published_at", "Publicada em", 14, lambda job: format_date(job.published_at)),
    Column("deadline", "Inscrições até", 14, lambda job: format_date(job.application_deadline)),
    Column("url", "Link", 14, lambda job: job.url),
]

SUMMARY_SECTIONS = [
    ("Por nível", lambda job: job.level or NOT_INFORMED),
    ("Por fonte", lambda job: job.source),
    ("Por modelo de trabalho", lambda job: job.workplace),
    ("Por estado", lambda job: job.state or NOT_INFORMED),
]


def select_columns(column_keys: list[str] | None) -> list[Column]:
    if not column_keys:
        return COLUMNS

    return [column for column in COLUMNS if column.key in column_keys]


def write_header(sheet: Worksheet, columns: list[Column]) -> None:
    sheet.append([column.title for column in columns])
    sheet.row_dimensions[1].height = HEADER_ROW_HEIGHT

    for column_index, column in enumerate(columns, start=1):
        cell = sheet.cell(row=1, column=column_index)
        cell.font = HEADER_FONT
        cell.fill = HEADER_FILL
        cell.alignment = Alignment(vertical="center")
        sheet.column_dimensions[cell.column_letter].width = column.width


def style_link_cell(sheet: Worksheet, row: int, column_index: int) -> None:
    cell = sheet.cell(row=row, column=column_index)
    cell.hyperlink = cell.value
    cell.value = LINK_TEXT
    cell.font = LINK_FONT


def paint_zebra_row(sheet: Worksheet, row: int, column_count: int) -> None:
    if row % 2 == 1:
        return

    for column_index in range(1, column_count + 1):
        sheet.cell(row=row, column=column_index).fill = ZEBRA_FILL


def write_job_rows(sheet: Worksheet, jobs: list[Job], columns: list[Column]) -> None:
    column_keys = [column.key for column in columns]

    for job in jobs:
        sheet.append([column.read_value(job) for column in columns])
        row = sheet.max_row
        paint_zebra_row(sheet, row, len(columns))

        if "url" in column_keys and job.url:
            style_link_cell(sheet, row, column_keys.index("url") + 1)


def write_jobs_sheet(sheet: Worksheet, jobs: list[Job], columns: list[Column]) -> None:
    sheet.title = "Vagas"
    write_header(sheet, columns)
    write_job_rows(sheet, jobs, columns)

    sheet.freeze_panes = "A2"
    sheet.auto_filter.ref = sheet.dimensions


def write_summary_section(sheet: Worksheet, title: str, counts: Counter) -> None:
    sheet.append([])
    sheet.append([title])
    sheet.cell(row=sheet.max_row, column=1).font = SECTION_FONT

    for value, count in counts.most_common():
        sheet.append([value, count])


def write_summary_sheet(sheet: Worksheet, jobs: list[Job]) -> None:
    sheet.title = "Resumo"
    sheet.column_dimensions["A"].width = 32
    sheet.column_dimensions["B"].width = 12

    sheet.append(["Resumo da busca de vagas"])
    sheet.cell(row=1, column=1).font = TITLE_FONT
    sheet.append([f"Gerada em {datetime.now().strftime('%d/%m/%Y às %H:%M')}"])
    sheet.cell(row=2, column=1).font = MUTED_FONT
    sheet.append(["Total de vagas", len(jobs)])

    for title, read_group in SUMMARY_SECTIONS:
        write_summary_section(sheet, title, Counter(read_group(job) for job in jobs))


def build_workbook(jobs: list[Job], column_keys: list[str] | None = None, include_summary: bool = True) -> Workbook:
    workbook = Workbook()
    write_jobs_sheet(workbook.active, jobs, select_columns(column_keys))

    if include_summary:
        write_summary_sheet(workbook.create_sheet(), jobs)

    return workbook


def build_spreadsheet_bytes(jobs: list[Job], column_keys: list[str] | None = None, include_summary: bool = True) -> bytes:
    buffer = BytesIO()
    build_workbook(jobs, column_keys, include_summary).save(buffer)
    return buffer.getvalue()


def save_spreadsheet(jobs: list[Job], file_path: Path) -> Path:
    file_path.parent.mkdir(parents=True, exist_ok=True)
    build_workbook(jobs).save(file_path)
    return file_path
