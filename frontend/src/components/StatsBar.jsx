import { motion } from "motion/react";

import { countByValue } from "../lib/jobFilters.js";
import { formatDateTime } from "../lib/text.js";
import AnimatedNumber from "./AnimatedNumber.jsx";

function buildStats(jobs) {
  const levels = countByValue(jobs, (job) => job.level);
  const workplaces = countByValue(jobs, (job) => job.workplace);

  return [
    { label: "Vagas encontradas", value: jobs.length, highlighted: true },
    { label: "Estágio", value: levels["Estágio"] || 0 },
    { label: "Júnior", value: levels["Júnior"] || 0 },
    { label: "Remotas", value: workplaces["Remoto"] || 0 },
  ];
}

function describeSearch(searchSeconds, updatedAt) {
  if (updatedAt) {
    return `Vagas atualizadas em ${formatDateTime(updatedAt)}`;
  }

  if (searchSeconds !== null) {
    return `Busca concluída em ${searchSeconds.toFixed(1)}s`;
  }

  return "";
}

function StatsBar({ jobs, searchSeconds, updatedAt }) {
  const searchDescription = describeSearch(searchSeconds, updatedAt);

  return (
    <div className="stats-bar">
      {buildStats(jobs).map((stat, index) => (
        <motion.div
          key={stat.label}
          className={stat.highlighted ? "stat-card highlighted" : "stat-card"}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: index * 0.06 }}
        >
          <span className="stat-value">
            <AnimatedNumber value={stat.value} />
          </span>
          <span className="stat-label">{stat.label}</span>
        </motion.div>
      ))}

      {searchDescription && <p className="search-time">{searchDescription}</p>}
    </div>
  );
}

export default StatsBar;
