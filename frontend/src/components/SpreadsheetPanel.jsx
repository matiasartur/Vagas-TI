import { useEffect, useState } from "react";
import { motion } from "motion/react";

import { downloadSpreadsheet, fetchSpreadsheetColumns } from "../api.js";
import GenerateButton from "./GenerateButton.jsx";
import { SheetIcon } from "./Icons.jsx";
import SpreadsheetPreview from "./SpreadsheetPreview.jsx";
import Toggle from "./Toggle.jsx";

const SUCCESS_MESSAGE_MILLISECONDS = 2500;
const DEFAULT_FILE_NAME = "vagas_estagio_ti";

function ColumnPicker({ columns, selectedKeys, onToggleColumn }) {
  return (
    <div className="column-picker">
      {columns.map((column) => {
        const isSelected = selectedKeys.includes(column.key);

        return (
          <motion.button
            key={column.key}
            type="button"
            className={isSelected ? "column-chip selected" : "column-chip"}
            onClick={() => onToggleColumn(column.key)}
            whileTap={{ scale: 0.92 }}
            aria-pressed={isSelected}
          >
            {column.title}
          </motion.button>
        );
      })}
    </div>
  );
}

function SpreadsheetPanel({ jobs }) {
  const [columns, setColumns] = useState([]);
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [fileName, setFileName] = useState(DEFAULT_FILE_NAME);
  const [includeSummary, setIncludeSummary] = useState(true);
  const [status, setStatus] = useState("idle");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    fetchSpreadsheetColumns()
      .then((loadedColumns) => {
        setColumns(loadedColumns);
        setSelectedKeys(loadedColumns.map((column) => column.key));
      })
      .catch((error) => setErrorMessage(error.message));
  }, []);

  function toggleColumn(columnKey) {
    setSelectedKeys((currentKeys) =>
      currentKeys.includes(columnKey)
        ? currentKeys.filter((key) => key !== columnKey)
        : [...currentKeys, columnKey]
    );
  }

  async function generateSpreadsheet() {
    setStatus("generating");
    setErrorMessage("");

    try {
      await downloadSpreadsheet({ jobs, columns: selectedKeys, includeSummary, fileName });
      setStatus("done");
      setTimeout(() => setStatus("idle"), SUCCESS_MESSAGE_MILLISECONDS);
    } catch (error) {
      setErrorMessage(error.message);
      setStatus("idle");
    }
  }

  const selectedColumns = columns.filter((column) => selectedKeys.includes(column.key));
  const cannotGenerate = jobs.length === 0 || selectedKeys.length === 0;

  return (
    <motion.aside
      className="panel spreadsheet-panel"
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="spreadsheet-heading">
        <span className="spreadsheet-icon">
          <SheetIcon size={22} />
        </span>
        <div>
          <h2>Sua planilha</h2>
          <p>
            {jobs.length} {jobs.length === 1 ? "vaga selecionada" : "vagas selecionadas"} com os filtros atuais
          </p>
        </div>
      </div>

      <SpreadsheetPreview jobs={jobs} columns={selectedColumns} />

      <div className="spreadsheet-section">
        <span className="field-label">Colunas</span>
        <ColumnPicker columns={columns} selectedKeys={selectedKeys} onToggleColumn={toggleColumn} />
      </div>

      <div className="spreadsheet-section">
        <label htmlFor="file-name" className="field-label">
          Nome do arquivo
        </label>
        <div className="file-name-field">
          <input id="file-name" value={fileName} onChange={(event) => setFileName(event.target.value)} />
          <span>.xlsx</span>
        </div>
      </div>

      <Toggle checked={includeSummary} onChange={setIncludeSummary} label="Incluir aba de resumo com totais" />

      {errorMessage && <p className="error-message">{errorMessage}</p>}

      <GenerateButton
        status={status}
        jobCount={jobs.length}
        disabled={cannotGenerate}
        onClick={generateSpreadsheet}
      />
    </motion.aside>
  );
}

export default SpreadsheetPanel;
