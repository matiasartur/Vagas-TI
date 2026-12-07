import { AnimatePresence, motion } from "motion/react";

const PREVIEW_ROW_COUNT = 3;

function formatDate(isoDate) {
  return isoDate ? new Date(isoDate).toLocaleDateString("pt-BR") : "";
}

const VALUE_READERS = {
  source: (job) => job.source,
  level: (job) => job.level,
  title: (job) => job.title,
  company: (job) => job.company,
  city: (job) => job.city,
  state: (job) => job.state,
  country: (job) => job.country,
  workplace: (job) => job.workplace,
  keywords: (job) => job.matched_keywords.join(", "),
  published_at: (job) => formatDate(job.published_at),
  deadline: (job) => formatDate(job.application_deadline),
  url: () => "Abrir vaga",
};

function readCellValue(job, columnKey) {
  const readValue = VALUE_READERS[columnKey];
  return readValue ? readValue(job) : "";
}

function SpreadsheetPreview({ jobs, columns }) {
  const previewJobs = jobs.slice(0, PREVIEW_ROW_COUNT);

  if (columns.length === 0) {
    return <p className="preview-empty">Escolha ao menos uma coluna.</p>;
  }

  return (
    <div className="sheet-preview">
      <table>
        <thead>
          <tr>
            <AnimatePresence initial={false}>
              {columns.map((column) => (
                <motion.th
                  key={column.key}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {column.title}
                </motion.th>
              ))}
            </AnimatePresence>
          </tr>
        </thead>
        <tbody>
          {previewJobs.map((job) => (
            <tr key={job.id}>
              {columns.map((column) => (
                <td key={column.key} className={column.key === "url" ? "link-cell" : ""}>
                  {readCellValue(job, column.key)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {jobs.length > PREVIEW_ROW_COUNT && (
        <p className="preview-more">+ {jobs.length - PREVIEW_ROW_COUNT} linhas</p>
      )}
    </div>
  );
}

export default SpreadsheetPreview;
