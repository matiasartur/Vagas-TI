import { formatDate } from "./text.js";

export const LINK_TEXT = "Abrir vaga";

export const SPREADSHEET_COLUMNS = [
  { key: "source", title: "Fonte", width: 14, read: (job) => job.source },
  { key: "level", title: "Nível", width: 10, read: (job) => job.level || "" },
  { key: "title", title: "Vaga", width: 50, read: (job) => job.title },
  { key: "company", title: "Empresa", width: 30, read: (job) => job.company },
  { key: "city", title: "Cidade", width: 20, read: (job) => job.city },
  { key: "state", title: "Estado", width: 20, read: (job) => job.state },
  { key: "country", title: "País", width: 12, read: (job) => job.country },
  { key: "workplace", title: "Modelo", width: 14, read: (job) => job.workplace },
  { key: "keywords", title: "Palavras-chave", width: 28, read: (job) => job.matched_keywords.join(", ") },
  { key: "published_at", title: "Publicada em", width: 14, read: (job) => formatDate(job.published_at) },
  { key: "deadline", title: "Inscrições até", width: 14, read: (job) => formatDate(job.application_deadline) },
  { key: "url", title: "Link", width: 14, read: () => LINK_TEXT },
];
