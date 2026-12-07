import { buildLocationOptions } from "../lib/jobFilters.js";
import { MapPinIcon } from "./Icons.jsx";
import Toggle from "./Toggle.jsx";

function LocationSelect({ id, label, placeholder, value, options, onChange }) {
  return (
    <div className="select-field">
      <label htmlFor={id} className="field-label">
        {label}
      </label>

      <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

function LocationFilters({ jobs, filters, onFiltersChange }) {
  const options = buildLocationOptions(jobs, filters);

  function selectCountry(country) {
    onFiltersChange({ ...filters, country, state: "", city: "" });
  }

  function selectState(state) {
    onFiltersChange({ ...filters, state, city: "" });
  }

  function selectCity(city) {
    onFiltersChange({ ...filters, city });
  }

  return (
    <div className="location-filters">
      <span className="section-title">
        <MapPinIcon size={16} /> Localização
      </span>

      <div className="location-selects">
        <LocationSelect
          id="country-filter"
          label="País"
          placeholder="Todos os países"
          value={filters.country}
          options={options.countries}
          onChange={selectCountry}
        />
        <LocationSelect
          id="state-filter"
          label="Estado"
          placeholder="Todos os estados"
          value={filters.state}
          options={options.states}
          onChange={selectState}
        />
        <LocationSelect
          id="city-filter"
          label="Cidade"
          placeholder="Todas as cidades"
          value={filters.city}
          options={options.cities}
          onChange={selectCity}
        />
      </div>

      <Toggle
        checked={filters.includeRemote}
        onChange={(includeRemote) => onFiltersChange({ ...filters, includeRemote })}
        label="Incluir vagas remotas ao filtrar por local"
      />
    </div>
  );
}

export default LocationFilters;
