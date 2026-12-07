import { buildSafeFileName, saveBlob } from "../lib/download.js";
import { filterByKeywords } from "../lib/keywordFilter.js";
import { SPREADSHEET_COLUMNS } from "../lib/spreadsheetColumns.js";

const SNAPSHOT_URL = `${import.meta.env.BASE_URL}vagas.json`;

let snapshotRequest = null;

async function downloadSnapshot() {
  const response = await fetch(SNAPSHOT_URL);

  if (!response.ok) {
    throw new Error("Não foi possível carregar as vagas. Tente recarregar a página.");
  }

  return response.json();
}

function loadSnapshot() {
  if (!snapshotRequest) {
    snapshotRequest = downloadSnapshot().catch((error) => {
      snapshotRequest = null;
      throw error;
    });
  }

  return snapshotRequest;
}

export async function searchJobs(keywords, matchAll) {
  const snapshot = await loadSnapshot();
  const jobs = filterByKeywords(snapshot.vagas, keywords, matchAll);

  return { total: jobs.length, vagas: jobs, gerado_em: snapshot.gerado_em };
}

export async function fetchSpreadsheetColumns() {
  return SPREADSHEET_COLUMNS.map((column) => ({ key: column.key, title: column.title }));
}

export async function downloadSpreadsheet({ jobs, columns, includeSummary, fileName }) {
  const { buildSpreadsheetBlob } = await import("../lib/browserSpreadsheet.js");
  const blob = await buildSpreadsheetBlob({ jobs, columns, includeSummary });
  saveBlob(blob, buildSafeFileName(fileName));
}
