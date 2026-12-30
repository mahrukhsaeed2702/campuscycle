const WEATHER = ["Clear", "Mist", "Rain or snow"];

/** Weather inputs shared by the prediction form and the simulator. */
export default function ConditionFields({ value, onChange }) {
  const set = (name, next) => onChange({ ...value, [name]: next });
  const numeric = (name, label, min, max) => (
    <label>{label}
      <input type="number" required min={min} max={max} step="any" value={value[name]}
        onChange={(e) => set(name, e.target.value)} />
    </label>
  );
  return (
    <>
      <label>Weather
        <select value={value.weather} onChange={(e) => set("weather", e.target.value)}>
          {WEATHER.map((name) => <option key={name}>{name}</option>)}
        </select>
      </label>
      {numeric("temp", "Temperature °C", -10, 45)}
      {numeric("humidity", "Humidity %", 0, 100)}
      {numeric("windspeed", "Wind speed", 0, 60)}
      <label className="check">
        <input type="checkbox" checked={value.holiday} onChange={(e) => set("holiday", e.target.checked)} />
        Public holiday
      </label>
    </>
  );
}

/** Input boxes hold text, the API expects numbers. */
export const toNumbers = (c) => ({
  ...c, temp: Number(c.temp), humidity: Number(c.humidity), windspeed: Number(c.windspeed),
});
