export function removeAccents(text) {
  return text.normalize("NFKD").replace(/\p{M}/gu, "");
}

export function compact(text) {
  return removeAccents(text).toLowerCase().replace(/[^a-z0-9+#]/g, "");
}

export function formatDate(isoDate) {
  return isoDate ? new Date(isoDate).toLocaleDateString("pt-BR", { timeZone: "UTC" }) : "";
}

export function formatDateTime(isoDate) {
  const date = new Date(isoDate);
  const day = date.toLocaleDateString("pt-BR");
  const time = date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  return `${day} às ${time}`;
}
