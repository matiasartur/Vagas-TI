import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import { CloseIcon } from "./Icons.jsx";

const SLIDE_TRANSITION = { type: "spring", stiffness: 700, damping: 40 };
const EXIT_TRANSITION = { duration: 0.12, ease: "easeOut" };

function KeywordChip({ keyword, onRemove, ref }) {
  return (
    <motion.span
      ref={ref}
      className="chip"
      layout
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.7, transition: EXIT_TRANSITION }}
      transition={SLIDE_TRANSITION}
    >
      {keyword}
      <button type="button" aria-label={`Remover ${keyword}`} onClick={() => onRemove(keyword)}>
        <CloseIcon size={14} />
      </button>
    </motion.span>
  );
}

function KeywordInput({ keywords, onChange }) {
  const [draft, setDraft] = useState("");

  function addKeyword() {
    const keyword = draft.trim();
    setDraft("");

    if (!keyword || keywords.includes(keyword)) {
      return;
    }

    onChange([...keywords, keyword]);
  }

  function removeKeyword(keywordToRemove) {
    onChange(keywords.filter((keyword) => keyword !== keywordToRemove));
  }

  function handleKeyDown(event) {
    if (event.key === "Backspace" && draft === "" && keywords.length > 0) {
      removeKeyword(keywords[keywords.length - 1]);
      return;
    }

    if (event.key !== "Enter" && event.key !== ",") {
      return;
    }

    event.preventDefault();
    addKeyword();
  }

  return (
    <div className="keyword-input">
      <label htmlFor="keyword-draft" className="field-label">
        Palavras-chave
      </label>

      <div className="keyword-box">
        <AnimatePresence initial={false} mode="popLayout">
          {keywords.map((keyword) => (
            <KeywordChip key={keyword} keyword={keyword} onRemove={removeKeyword} />
          ))}
        </AnimatePresence>

        <motion.input
          layout
          transition={SLIDE_TRANSITION}
          id="keyword-draft"
          value={draft}
          placeholder={keywords.length === 0 ? "Ex.: python, react, remoto" : "Adicionar…"}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={addKeyword}
        />
      </div>

      <p className="field-hint">Aperte Enter ou vírgula para adicionar.</p>
    </div>
  );
}

export default KeywordInput;
