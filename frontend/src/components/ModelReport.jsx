import { useState } from "react";
import { useApi } from "../api.js";
import { COLORS, dateName, hourName, number } from "../format.js";
import { Bars, Lines } from "./Charts.jsx";
import Section from "./Section.jsx";

/** Split the test rows into weeks: days 1-7, 8-14 and 15-19 of each month. */
function toWeeks(rows) {
  const weeks = new Map();
  for (const row of rows) {
    const day = Number(row.datetime.slice(8, 10));
    const key = `${row.datetime.slice(0, 7)}-${Math.floor((day - 1) / 7)}`;
    if (!weeks.has(key)) weeks.set(key, []);
    weeks.get(key).push({ x: row.datetime, actual: row.count, predicted: row.predicted });
  }
  return [...weeks.values()];
}

function Report({ data }) {
  const weeks = toWeeks(data.test_predictions);
  const [chosen, setChosen] = useState(4);
  const best = data.test[data.chosen_model];
  const baseline = data.test["Baseline: past average"];
  const byHour = data.error_by_hour;
  const worst = byHour.reduce((a, b) => (b.mae > a.mae ? b : a));
  const rain = data.error_by_weather.find((row) => row.weather_name === "Rain or snow");
  const clear = data.error_by_weather.find((row) => row.weather_name === "Clear");

  return (
    <>
      <p>
        On average the estimate was <strong>{number(best.mae)} rentals per hour</strong> away from the real number.
        Using the past average for the same hour would have been {number(baseline.mae)} away.
      </p>
      <div className="scroll">
        <table className="data">
          <thead><tr>
            <th scope="col">Model</th><th scope="col" className="number">MAE</th>
            <th scope="col" className="number">RMSE</th><th scope="col" className="number">R²</th>
          </tr></thead>
          <tbody>
            {Object.entries(data.test).map(([name, s]) => (
              <tr key={name} className={name === data.chosen_model ? "chosen" : undefined}>
                <td>{name}</td><td className="number">{number(s.mae, 1)}</td>
                <td className="number">{number(s.rmse, 1)}</td><td className="number">{number(s.r2, 3)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note">
        MAE is the average error in rentals. RMSE is similar but punishes large errors more. R² is the share of the
        variation the model explains, where 1 is perfect.
      </p>

      <h3>Actual and predicted rentals</h3>
      <label className="search">Test week
        <select value={chosen} onChange={(e) => setChosen(Number(e.target.value))}>
          {weeks.map((week, i) => (
            <option key={i} value={i}>{dateName(week[0].x)} to {dateName(week.at(-1).x)}</option>
          ))}
        </select>
      </label>
      <Lines rows={weeks[chosen]} interval={23} xName={(x) => dateName(String(x)).slice(0, -5)}
        tooltipName={(x) => `${dateName(String(x))}, ${hourName(Number(String(x).slice(11, 13)))}`}
        lines={[{ key: "actual", name: "Actual", color: COLORS.actual },
                { key: "predicted", name: "Predicted", color: COLORS.predicted }]} />

      <h3>Where it goes wrong</h3>
      <p>
        Errors are largest at {hourName(worst.hour)}, about {number(worst.mae)} rentals. In rain or snow the average
        error is {number(rain.mae)}, compared with {number(clear.mae)} when it is clear. The model also treats every
        holiday like a weekend, although some people still commute.
      </p>
      <Bars rows={byHour.map((row) => ({ x: row.hour, y: row.mae }))} color={COLORS.bar} labels={false}
        name="Average error" xName={hourName} />
    </>
  );
}

export default function ModelReport() {
  const state = useApi("/api/model");
  const period = state.data?.test_period.map(dateName);
  return (
    <Section title="How accurate is it?" state={state}
      note={period && `Tested on ${number(state.data.test_rows)} hours the model never saw, ${period[0]} to ${period[1]}.`}>
      {state.data && <Report data={state.data} />}
    </Section>
  );
}
