import ExcelJS from "exceljs";

import { countByValue } from "./jobFilters.js";
import { LINK_TEXT, SPREADSHEET_COLUMNS } from "./spreadsheetColumns.js";
import { formatDateTime } from "./text.js";

const EXCEL_MEDIA_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const NOT_INFORMED = "Não informado";

const BRAND_COLOR = "FF5B3FD9";
const ZEBRA_COLOR = "FFF3F0FE";
const LINK_COLOR = "FF4A2FC4";
const MUTED_COLOR = "FF6B6785";

const HEADER_FONT = { bold: true, color: { argb: "FFFFFFFF" } };
const LINK_FONT = { bold: true, underline: true, color: { argb: LINK_COLOR } };
const TITLE_FONT = { bold: true, size: 16, color: { argb: BRAND_COLOR } };
const SECTION_FONT = { bold: true, size: 12, color: { argb: BRAND_COLOR } };
const MUTED_FONT = { italic: true, color: { argb: MUTED_COLOR } };

const SUMMARY_SECTIONS = [
  { title: "Por nível", read: (job) => job.level || NOT_INFORMED },
  { title: "Por fonte", read: (job) => job.source },
  { title: "Por modelo de trabalho", read: (job) => job.workplace },
  { title: "Por estado", read: (job) => job.state || NOT_INFORMED },
];

function solidFill(argb) {
  return { type: "pattern", pattern: "solid", fgColor: { argb } };
}

function styleHeaderRow(row) {
  row.height = 24;

  row.eachCell((cell) => {
    cell.font = HEADER_FONT;
    cell.fill = solidFill(BRAND_COLOR);
    cell.alignment = { vertical: "middle" };
  });
}

function readCellValue(job, column) {
  if (column.key === "url") {
    return job.url ? { text: LINK_TEXT, hyperlink: job.url } : "";
  }

  return column.read(job);
}

function styleJobRow(row, columns, rowIndex) {
  const isZebraRow = rowIndex % 2 === 0;

  columns.forEach((column, columnIndex) => {
    const cell = row.getCell(columnIndex + 1);

    if (isZebraRow) {
      cell.fill = solidFill(ZEBRA_COLOR);
    }

    if (column.key === "url") {
      cell.font = LINK_FONT;
    }
  });
}

function addJobsSheet(workbook, jobs, columns) {
  const sheet = workbook.addWorksheet("Vagas", { views: [{ state: "frozen", ySplit: 1 }] });
  sheet.columns = columns.map((column) => ({ header: column.title, key: column.key, width: column.width }));
  styleHeaderRow(sheet.getRow(1));

  jobs.forEach((job, rowIndex) => {
    const row = sheet.addRow(columns.map((column) => readCellValue(job, column)));
    styleJobRow(row, columns, rowIndex);
  });

  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: columns.length } };
}

function sortByCountDescending(counts) {
  return Object.entries(counts).sort(([, firstCount], [, secondCount]) => secondCount - firstCount);
}

function addSummarySection(sheet, section, jobs) {
  sheet.addRow([]);
  sheet.addRow([section.title]).getCell(1).font = SECTION_FONT;

  for (const [value, count] of sortByCountDescending(countByValue(jobs, section.read))) {
    sheet.addRow([value, count]);
  }
}

function addSummarySheet(workbook, jobs) {
  const sheet = workbook.addWorksheet("Resumo");
  sheet.getColumn(1).width = 32;
  sheet.getColumn(2).width = 12;

  sheet.addRow(["Resumo da busca de vagas"]).getCell(1).font = TITLE_FONT;
  sheet.addRow([`Gerada em ${formatDateTime(new Date().toISOString())}`]).getCell(1).font = MUTED_FONT;
  sheet.addRow(["Total de vagas", jobs.length]);

  SUMMARY_SECTIONS.forEach((section) => addSummarySection(sheet, section, jobs));
}

function selectColumns(columnKeys) {
  if (columnKeys.length === 0) {
    return SPREADSHEET_COLUMNS;
  }

  return SPREADSHEET_COLUMNS.filter((column) => columnKeys.includes(column.key));
}

export async function buildSpreadsheetBlob({ jobs, columns, includeSummary }) {
  const workbook = new ExcelJS.Workbook();
  addJobsSheet(workbook, jobs, selectColumns(columns));

  if (includeSummary) {
    addSummarySheet(workbook, jobs);
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([buffer], { type: EXCEL_MEDIA_TYPE });
}
