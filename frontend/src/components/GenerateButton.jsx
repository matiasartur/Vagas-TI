import { AnimatePresence, motion } from "motion/react";

import { CheckIcon, DownloadIcon } from "./Icons.jsx";

const BUTTON_CONTENT = {
  idle: { icon: <DownloadIcon />, text: "Gerar planilha" },
  generating: { icon: <span className="spinner" />, text: "Gerando…" },
  done: { icon: <CheckIcon />, text: "Planilha baixada!" },
};

function GenerateButton({ status, jobCount, disabled, onClick }) {
  const content = BUTTON_CONTENT[status] || BUTTON_CONTENT.idle;

  return (
    <motion.button
      type="button"
      className={status === "done" ? "generate-button done" : "generate-button"}
      disabled={disabled || status === "generating"}
      onClick={onClick}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={status}
          className="generate-button-content"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {content.icon}
          {content.text}
          {status === "idle" && <span className="generate-count">{jobCount}</span>}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

export default GenerateButton;
