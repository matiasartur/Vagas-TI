const BACKEND_OFFLINE_MESSAGE = "Não foi possível falar com o servidor. O backend está rodando?";

async function postJson(url, body) {
  try {
    return await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error(BACKEND_OFFLINE_MESSAGE);
  }
}

export async function searchJobs(keywords, matchAll) {
  const response = await postJson("/api/vagas/buscar", { keywords, match_all: matchAll });

  if (!response.ok) {
    throw new Error("A busca falhou. Tente novamente em instantes.");
  }

  return response.json();
}

export async function fetchSpreadsheetColumns() {
  const response = await fetch("/api/planilha/colunas");

  if (!response.ok) {
    throw new Error(BACKEND_OFFLINE_MESSAGE);
  }

  return response.json();
}

function readFileName(response, fallbackName) {
  const disposition = response.headers.get("Content-Disposition") || "";
  const match = disposition.match(/filename="([^"]+)"/);
  return match ? match[1] : `${fallbackName}.xlsx`;
}

function saveBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

export async function downloadSpreadsheet({ jobs, columns, includeSummary, fileName }) {
  const response = await postJson("/api/planilha", {
    vagas: jobs,
    colunas: columns,
    incluir_resumo: includeSummary,
    nome_arquivo: fileName,
  });

  if (!response.ok) {
    throw new Error("Não foi possível gerar a planilha.");
  }

  saveBlob(await response.blob(), readFileName(response, fileName));
}
