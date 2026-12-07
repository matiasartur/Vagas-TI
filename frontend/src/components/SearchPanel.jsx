import { motion } from "motion/react";

import { SearchIcon } from "./Icons.jsx";
import KeywordInput from "./KeywordInput.jsx";
import Toggle from "./Toggle.jsx";

function SearchPanel({ keywords, onKeywordsChange, matchAll, onMatchAllChange, isLoading, onSearch }) {
  function handleSubmit(event) {
    event.preventDefault();
    onSearch();
  }

  return (
    <motion.form
      className="panel search-panel"
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
    >
      <KeywordInput keywords={keywords} onChange={onKeywordsChange} />

      <div className="search-actions">
        <Toggle checked={matchAll} onChange={onMatchAllChange} label="Exigir todas as palavras-chave" />

        <motion.button
          type="submit"
          className="primary-button"
          disabled={isLoading}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
        >
          {isLoading ? <span className="spinner" /> : <SearchIcon />}
          {isLoading ? "Buscando…" : "Buscar vagas"}
        </motion.button>
      </div>
    </motion.form>
  );
}

export default SearchPanel;
