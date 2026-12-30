export const NO_FILTERS = { start: "", end: "", season: [], weather: [], day_type: [] };

/** Buttons where several can be on at once. None on means "all". */
function Choices({ label, options, selected, onChange }) {
  const toggle = (option) => onChange(
    selected.includes(option) ? selected.filter((item) => item !== option) : [...selected, option]);
  return (
    <fieldset>
      <legend>{label}</legend>
      <div className="choices">
        {options.map((option) => (
          <button key={option} type="button" aria-pressed={selected.includes(option)}
            onClick={() => toggle(option)}>{option}</button>
        ))}
      </div>
    </fieldset>
  );
}

export default function Filters({ options, filters, onChange }) {
  const set = (name) => (value) => onChange({ ...filters, [name]: value });
  const active = JSON.stringify(filters) !== JSON.stringify(NO_FILTERS);
  const dates = { type: "date", min: options.first_date, max: options.last_date };
  return (
    <form className="filters" aria-label="Filters" onSubmit={(event) => event.preventDefault()}>
      <label>From
        <input {...dates} value={filters.start || options.first_date} onChange={(e) => set("start")(e.target.value)} />
      </label>
      <label>To
        <input {...dates} value={filters.end || options.last_date} onChange={(e) => set("end")(e.target.value)} />
      </label>
      <Choices label="Season" options={options.seasons} selected={filters.season} onChange={set("season")} />
      <Choices label="Weather" options={options.weather} selected={filters.weather} onChange={set("weather")} />
      <Choices label="Day" options={options.day_types} selected={filters.day_type} onChange={set("day_type")} />
      <button type="button" className="quiet" disabled={!active} onClick={() => onChange(NO_FILTERS)}>Clear filters</button>
    </form>
  );
}
