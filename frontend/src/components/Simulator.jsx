import { useState } from "react";
import { post } from "../api.js";
import { SCENARIO_COLORS, hourName, number } from "../format.js";
import { Lines } from "./Charts.jsx";
import ConditionFields, { toNumbers } from "./ConditionFields.jsx";
import Section from "./Section.jsx";

const START = [
  { id: 1, name: "Clear day", weather: "Clear", temp: 26, humidity: 50, windspeed: 12, holiday: false },
  { id: 2, name: "Rainy day", weather: "Rain or snow", temp: 20, humidity: 88, windspeed: 18, holiday: false },
];

function Comparison({ result }) {
  const [first, ...others] = result.scenarios;
  const peak = (s) => s.hours.reduce((best, hour) => (hour.predicted > best.predicted ? hour : best));
  const change = (s) => {
    const difference = Math.round((s.total / first.total - 1) * 100);
    return `${difference > 0 ? "+" : difference < 0 ? "−" : ""}${Math.abs(difference)}%`;
  };
  // Keys are positions, not names, because two scenarios may share a name
  const rows = first.hours.map((hour, i) => Object.fromEntries(
    [["x", hour.hour], ...result.scenarios.map((s, n) => [`s${n}`, s.hours[i].predicted])]));

  return (
    <div role="status">
      <Lines rows={rows} xName={hourName}
        lines={result.scenarios.map((s, n) => ({ key: `s${n}`, name: s.name, color: SCENARIO_COLORS[n] }))} />
      <div className="scroll">
        <table className="data">
          <thead><tr>
            <th scope="col">Scenario</th><th scope="col" className="number">Day total</th>
            <th scope="col" className="number">Against {first.name}</th><th scope="col">Busiest hour</th>
          </tr></thead>
          <tbody>
            {[first, ...others].map((s, n) => (
              <tr key={n}>
                <td><span className="swatch" style={{ background: SCENARIO_COLORS[n] }} />{s.name}</td>
                <td className="number">{number(s.total)}</td>
                <td className="number">{n === 0 ? "" : change(s)}</td>
                <td>{hourName(peak(s).hour)}, {number(peak(s).predicted)} rentals</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note">{result.note}</p>
    </div>
  );
}

export default function Simulator() {
  const [day, setDay] = useState("2012-06-12");
  const [scenarios, setScenarios] = useState(START);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  function update(next) { setScenarios(next); setResult(null); setError(null); }
  const replace = (id, next) => update(scenarios.map((s) => (s.id === id ? next : s)));
  const add = () => update([...scenarios, {
    ...scenarios.at(-1), id: Math.max(...scenarios.map((s) => s.id)) + 1, name: `Scenario ${scenarios.length + 1}` }]);

  async function submit(event) {
    event.preventDefault();
    setError(null);
    try {
      const body = scenarios.map(({ id, ...scenario }) => toNumbers(scenario));
      setResult(await post("/api/simulate", { day, scenarios: body }));
    } catch (problem) { setResult(null); setError(problem.message); }
  }

  return (
    <Section title="Compare scenarios"
      note="See how the same day could change under different weather. The first scenario is the one the others are compared with.">
      <form onSubmit={submit}>
        <label className="search">Date
          <input type="date" required min="2011-01-01" max="2012-12-31" value={day}
            onChange={(e) => { setDay(e.target.value); setResult(null); }} />
        </label>
        {scenarios.map((scenario, n) => (
          <fieldset key={scenario.id} className="scenario" style={{ borderLeftColor: SCENARIO_COLORS[n] }}>
            <legend className="hidden">{scenario.name}</legend>
            <label>Name
              <input required maxLength={40} value={scenario.name}
                onChange={(e) => replace(scenario.id, { ...scenario, name: e.target.value })} />
            </label>
            <ConditionFields value={scenario} onChange={(next) => replace(scenario.id, next)} />
            {scenarios.length > 1 && (
              <button type="button" className="quiet" aria-label={`Remove ${scenario.name}`}
                onClick={() => update(scenarios.filter((s) => s.id !== scenario.id))}>Remove</button>
            )}
          </fieldset>
        ))}
        <div className="actions">
          <button className="primary">Compare scenarios</button>
          {scenarios.length < 4 && <button type="button" onClick={add}>Add scenario</button>}
        </div>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      {result && <Comparison result={result} />}
    </Section>
  );
}
