import { AnimatePresence, motion } from "motion/react";

import { SPREADSHEET_COLUMNS } from "../lib/spreadsheetColumns.js";

const PREVIEW_ROW_COUNT = 3;

function readCellValue(job, columnKey) {
  const column = SPREADSHEET_COLUMNS.find((spreadsheetColumn) => spreadsheetColumn.key === columnKey);
  return column ? column.read(job) : "";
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
