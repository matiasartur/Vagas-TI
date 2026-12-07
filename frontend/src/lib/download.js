import { removeAccents } from "./text.js";

const DEFAULT_FILE_NAME = "vagas_estagio_ti";

export function buildSafeFileName(requestedName) {
  const asciiName = removeAccents(requestedName).trim().replace(/ /g, "_");
  const safeName = asciiName.replace(/[^A-Za-z0-9_-]/g, "");
  return `${safeName || DEFAULT_FILE_NAME}.xlsx`;
}

export function saveBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
