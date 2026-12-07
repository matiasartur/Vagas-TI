import { AnimatePresence, motion } from "motion/react";

import JobCard from "./JobCard.jsx";

function JobList({ jobs, excludedIds, onToggleIncluded, onIncludeAll, onExcludeAll }) {
  if (jobs.length === 0) {
    return (
      <motion.p className="empty-message" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        Nenhuma vaga com esses filtros. Tente limpar algum filtro.
      </motion.p>
    );
  }

  return (
    <section className="job-list-section">
      <div className="list-heading">
        <h2>Vagas</h2>
        <div className="list-actions">
          <button type="button" className="text-button" onClick={onIncludeAll}>
            Marcar todas
          </button>
          <button type="button" className="text-button" onClick={onExcludeAll}>
            Desmarcar todas
          </button>
        </div>
      </div>

      <ul className="job-list">
        <AnimatePresence mode="popLayout">
          {jobs.map((job, index) => (
            <JobCard
              key={job.id}
              job={job}
              index={index}
              isIncluded={!excludedIds.has(job.id)}
              onToggleIncluded={onToggleIncluded}
            />
          ))}
        </AnimatePresence>
      </ul>
    </section>
  );
}

export default JobList;
