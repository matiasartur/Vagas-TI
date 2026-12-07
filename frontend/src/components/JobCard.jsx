import { motion } from "motion/react";

import { ArrowUpRightIcon, BuildingIcon, CheckIcon, MapPinIcon, SheetIcon } from "./Icons.jsx";

const MAX_STAGGERED_CARDS = 12;

function formatDate(isoDate) {
  return isoDate ? new Date(isoDate).toLocaleDateString("pt-BR") : "";
}

function SpreadsheetToggle({ isIncluded, onToggle }) {
  const label = isIncluded ? "Remover da planilha" : "Adicionar à planilha";

  return (
    <motion.button
      type="button"
      className={isIncluded ? "sheet-toggle included" : "sheet-toggle"}
      onClick={onToggle}
      whileTap={{ scale: 0.9 }}
      aria-pressed={isIncluded}
      title={label}
      aria-label={label}
    >
      {isIncluded ? <CheckIcon size={16} /> : <SheetIcon size={16} />}
      <span>{isIncluded ? "Na planilha" : "Fora da planilha"}</span>
    </motion.button>
  );
}

function JobCard({ job, index, isIncluded, onToggleIncluded }) {
  const entranceDelay = Math.min(index, MAX_STAGGERED_CARDS) * 0.04;

  return (
    <motion.li
      className={isIncluded ? "job-card" : "job-card excluded"}
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.35, delay: entranceDelay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -3 }}
    >
      <div className="job-card-badges">
        <span className="badge level">{job.level}</span>
        <span className="badge source">{job.source}</span>
        <span className="badge workplace">{job.workplace}</span>
      </div>

      <h3>{job.title}</h3>

      <div className="job-meta">
        {job.company && (
          <span>
            <BuildingIcon size={15} /> {job.company}
          </span>
        )}
        {job.location && (
          <span>
            <MapPinIcon size={15} /> {job.location}
          </span>
        )}
      </div>

      {job.matched_keywords.length > 0 && (
        <div className="job-keywords">
          {job.matched_keywords.map((keyword) => (
            <span key={keyword} className="keyword-tag">
              {keyword}
            </span>
          ))}
        </div>
      )}

      <div className="job-card-footer">
        <SpreadsheetToggle isIncluded={isIncluded} onToggle={() => onToggleIncluded(job.id)} />

        <div className="job-card-links">
          {job.published_at && <span className="job-date">{formatDate(job.published_at)}</span>}
          <a href={job.url} target="_blank" rel="noreferrer" className="job-link">
            Ver vaga <ArrowUpRightIcon size={15} />
          </a>
        </div>
      </div>
    </motion.li>
  );
}

export default JobCard;
