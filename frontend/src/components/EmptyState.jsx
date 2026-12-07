import { motion } from "motion/react";

import { SparklesIcon } from "./Icons.jsx";

const STEPS = [
  "Escolha suas palavras-chave",
  "Filtre por nível, modelo e localização",
  "Gere a planilha com as vagas que quiser",
];

function EmptyState() {
  return (
    <motion.section
      className="empty-state"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.25 }}
    >
      <span className="empty-state-icon">
        <SparklesIcon size={26} />
      </span>

      <ol>
        {STEPS.map((step, index) => (
          <motion.li
            key={step}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.35 + index * 0.1 }}
          >
            <span className="step-number">{index + 1}</span>
            {step}
          </motion.li>
        ))}
      </ol>
    </motion.section>
  );
}

export default EmptyState;
