import { useState } from "react";
import { get, post } from "../api.js";
import { dateName, hourName, number } from "../format.js";
import ConditionFields, { toNumbers } from "./ConditionFields.jsx";
import Section from "./Section.jsx";

function Result({ result }) {
  return (
    <div className="result" role="status">
      <p className="big">{number(result.predicted)} <span>rentals</span></p>
      <p>
        {dateName(result.datetime)}, {hourName(result.hour)} to {hourName((result.hour + 1) % 24)}.{" "}
        {result.day_type}, {result.season.toLowerCase()}.
      </p>
      <p>Likely between <strong>{number(result.low)}</strong> and <strong>{number(result.high)}</strong>.
        In testing, about 8 in 10 hours fell inside a range this wide.</p>
      <p className="note">{result.note}</p>
    </div>
  );
}

export default function PredictionForm() {
  const [day, setDay] = useState("2012-06-12");
  const [hour, setHour] = useState(17);
  const [conditions, setConditions] = useState({
    weather: "Clear", temp: 27, humidity: 50, windspeed: 13, holiday: false });
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Any change makes the old answer out of date, so remove it
  const change = (setter) => (value) => { setter(value); setResult(null); setError(null); };

  async function fillTypical() {
    try {
      const typical = await get("/api/typical-weather", { month: Number(day.slice(5, 7)), hour });
      change(setConditions)({ ...conditions, ...typical });
    } catch (problem) { setError(problem.message); }
  }

  async function submit(event) {
    event.preventDefault();
    setError(null);
    try {
      const when = `${day}T${String(hour).padStart(2, "0")}:00:00`;
      setResult(await post("/api/predict", { when, ...toNumbers(conditions) }));
    } catch (problem) { setResult(null); setError(problem.message); }
  }

  return (
    <Section title="Estimate one hour" note="Choose a date in 2011 or 2012, the years the model has learned from.">
      <div className="split">
        <form className="fields" onSubmit={submit}>
          <label>Date
            <input type="date" required min="2011-01-01" max="2012-12-31" value={day}
              onChange={(e) => change(setDay)(e.target.value)} />
          </label>
          <label>Hour
            <select value={hour} onChange={(e) => change(setHour)(Number(e.target.value))}>
              {Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{hourName(h)}</option>)}
            </select>
          </label>
          <ConditionFields value={conditions} onChange={change(setConditions)} />
          <div className="actions">
            <button className="primary">Estimate demand</button>
            <button type="button" disabled={!day} onClick={fillTypical}>Use typical weather</button>
          </div>
        </form>
        <div>
          {error && <p className="error" role="alert">{error}</p>}
          {result ? <Result result={result} />
            : !error && <p className="empty">Set the conditions, then select Estimate demand.</p>}
        </div>
      </div>
    </Section>
  );
}
