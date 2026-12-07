import { ALL_OPTIONS, DEFAULT_FILTERS } from "../lib/jobFilters.js";
import FilterDropdown from "./FilterDropdown.jsx";
import LocationFilters from "./LocationFilters.jsx";

const LEVEL_OPTIONS = [ALL_OPTIONS, "Estágio", "Júnior"];
const WORKPLACE_OPTIONS = [ALL_OPTIONS, "Remoto", "Híbrido", "Presencial"];
const SOURCE_OPTIONS = [ALL_OPTIONS, "Gupy", "Programathor", "GitHub"];

function FiltersPanel({ jobs, filters, onFiltersChange }) {
  function updateFilter(name, value) {
    onFiltersChange({ ...filters, [name]: value });
  }

  return (
    <section className="panel filters-panel">
      <div className="panel-heading">
        <h2>Filtros</h2>
        <button type="button" className="text-button" onClick={() => onFiltersChange(DEFAULT_FILTERS)}>
          Limpar filtros
        </button>
      </div>

      <div className="filter-groups">
        <FilterDropdown
          label="Nível"
          options={LEVEL_OPTIONS}
          selected={filters.level}
          onSelect={(value) => updateFilter("level", value)}
        />
        <FilterDropdown
          label="Modelo"
          options={WORKPLACE_OPTIONS}
          selected={filters.workplace}
          onSelect={(value) => updateFilter("workplace", value)}
        />
        <FilterDropdown
          label="Fonte"
          options={SOURCE_OPTIONS}
          selected={filters.source}
          onSelect={(value) => updateFilter("source", value)}
        />
      </div>

      <LocationFilters jobs={jobs} filters={filters} onFiltersChange={onFiltersChange} />
    </section>
  );
}

export default FiltersPanel;
