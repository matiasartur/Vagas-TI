export const ALL_OPTIONS = "Todos";

export const DEFAULT_FILTERS = {
  level: ALL_OPTIONS,
  workplace: ALL_OPTIONS,
  source: ALL_OPTIONS,
  country: "",
  state: "",
  city: "",
  includeRemote: true,
};

function matchesOption(value, selected) {
  return selected === ALL_OPTIONS || value === selected;
}

function matchesLocationValue(value, selected) {
  return selected === "" || value === selected;
}

function hasLocationFilter(filters) {
  return filters.country !== "" || filters.state !== "" || filters.city !== "";
}

function matchesLocation(job, filters) {
  if (!hasLocationFilter(filters)) {
    return true;
  }

  if (filters.includeRemote && job.workplace === "Remoto") {
    return true;
  }

  return (
    matchesLocationValue(job.country, filters.country) &&
    matchesLocationValue(job.state, filters.state) &&
    matchesLocationValue(job.city, filters.city)
  );
}

function matchesAllFilters(job, filters) {
  return (
    matchesOption(job.level, filters.level) &&
    matchesOption(job.workplace, filters.workplace) &&
    matchesOption(job.source, filters.source) &&
    matchesLocation(job, filters)
  );
}

export function applyFilters(jobs, filters) {
  return jobs.filter((job) => matchesAllFilters(job, filters));
}

function listUniqueSorted(values) {
  const filledValues = values.filter((value) => value);
  return [...new Set(filledValues)].sort((first, second) => first.localeCompare(second, "pt-BR"));
}

export function buildLocationOptions(jobs, filters) {
  const jobsInCountry = jobs.filter((job) => matchesLocationValue(job.country, filters.country));
  const jobsInState = jobsInCountry.filter((job) => matchesLocationValue(job.state, filters.state));

  return {
    countries: listUniqueSorted(jobs.map((job) => job.country)),
    states: listUniqueSorted(jobsInCountry.map((job) => job.state)),
    cities: listUniqueSorted(jobsInState.map((job) => job.city)),
  };
}

export function countByValue(jobs, readValue) {
  return jobs.reduce((counts, job) => {
    const value = readValue(job);
    counts[value] = (counts[value] || 0) + 1;
    return counts;
  }, {});
}
