import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import { searchJobs } from "./api.js";
import EmptyState from "./components/EmptyState.jsx";
import FiltersPanel from "./components/FiltersPanel.jsx";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import JobList from "./components/JobList.jsx";
import LoadingSkeleton from "./components/LoadingSkeleton.jsx";
import SearchPanel from "./components/SearchPanel.jsx";
import SpreadsheetPanel from "./components/SpreadsheetPanel.jsx";
import StatsBar from "./components/StatsBar.jsx";
import { useTheme } from "./hooks/useTheme.js";
import { applyFilters, DEFAULT_FILTERS } from "./lib/jobFilters.js";

const DEFAULT_KEYWORDS = ["python", "front-end", "react", "remoto"];

function addIds(currentIds, idsToAdd) {
  return new Set([...currentIds, ...idsToAdd]);
}

function removeIds(currentIds, idsToRemove) {
  const remainingIds = new Set(currentIds);
  idsToRemove.forEach((id) => remainingIds.delete(id));
  return remainingIds;
}

function App() {
  const { theme, toggleTheme } = useTheme();
  const [keywords, setKeywords] = useState(DEFAULT_KEYWORDS);
  const [matchAll, setMatchAll] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [excludedIds, setExcludedIds] = useState(new Set());
  const [status, setStatus] = useState("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [searchSeconds, setSearchSeconds] = useState(null);
  const [updatedAt, setUpdatedAt] = useState(null);

  async function handleSearch() {
    const startedAt = performance.now();
    setStatus("loading");
    setErrorMessage("");

    try {
      const result = await searchJobs(keywords, matchAll);
      setJobs(result.vagas);
      setFilters(DEFAULT_FILTERS);
      setExcludedIds(new Set());
      setSearchSeconds((performance.now() - startedAt) / 1000);
      setUpdatedAt(result.gerado_em || null);
      setStatus("done");
    } catch (error) {
      setErrorMessage(error.message);
      setStatus(jobs.length > 0 ? "done" : "idle");
    }
  }

  function toggleIncluded(jobId) {
    const isExcluded = excludedIds.has(jobId);
    setExcludedIds(isExcluded ? removeIds(excludedIds, [jobId]) : addIds(excludedIds, [jobId]));
  }

  const visibleJobs = applyFilters(jobs, filters);
  const visibleIds = visibleJobs.map((job) => job.id);
  const spreadsheetJobs = visibleJobs.filter((job) => !excludedIds.has(job.id));

  return (
    <div className="app">
      <div className="background-glow" aria-hidden="true">
        <span className="glow glow-one" />
        <span className="glow glow-two" />
      </div>

      <Header theme={theme} onToggleTheme={toggleTheme} />

      <main className="container">
        <Hero />

        <SearchPanel
          keywords={keywords}
          onKeywordsChange={setKeywords}
          matchAll={matchAll}
          onMatchAllChange={setMatchAll}
          isLoading={status === "loading"}
          onSearch={handleSearch}
        />

        {errorMessage && <p className="error-message">{errorMessage}</p>}

        <AnimatePresence mode="wait">
          {status === "idle" && <EmptyState key="empty" />}

          {status === "loading" && <LoadingSkeleton key="loading" />}

          {status === "done" && (
            <motion.div key="results" className="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <StatsBar jobs={visibleJobs} searchSeconds={searchSeconds} updatedAt={updatedAt} />

              <div className="results-layout">
                <div className="results-main">
                  <FiltersPanel jobs={jobs} filters={filters} onFiltersChange={setFilters} />
                  <JobList
                    jobs={visibleJobs}
                    excludedIds={excludedIds}
                    onToggleIncluded={toggleIncluded}
                    onIncludeAll={() => setExcludedIds(removeIds(excludedIds, visibleIds))}
                    onExcludeAll={() => setExcludedIds(addIds(excludedIds, visibleIds))}
                  />
                </div>

                <SpreadsheetPanel jobs={spreadsheetJobs} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}

export default App;
