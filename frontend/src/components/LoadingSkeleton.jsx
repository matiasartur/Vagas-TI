import { motion } from "motion/react";

const SKELETON_CARD_COUNT = 4;
const LOADING_SOURCES = ["Gupy", "Programathor", "GitHub"];

function LoadingSkeleton() {
  return (
    <motion.div className="loading-area" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="loading-sources">
        {LOADING_SOURCES.map((source, index) => (
          <motion.span
            key={source}
            className="loading-source"
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.4, repeat: Infinity, delay: index * 0.2 }}
          >
            Consultando {source}…
          </motion.span>
        ))}
      </div>

      <ul className="job-list">
        {Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
          <li key={index} className="job-card skeleton">
            <span className="skeleton-line short" />
            <span className="skeleton-line" />
            <span className="skeleton-line medium" />
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

export default LoadingSkeleton;
