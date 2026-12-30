import { useState } from "react";
import { WEEKDAYS, hourName, number } from "../format.js";

const STEPS = ["#e6f0fb", "#cce3fd", "#9dc8f7", "#6aabf1", "#338ced", "#2370cd", "#1757ac", "#0e3d7e"];
const HOURS = Array.from({ length: 24 }, (_, hour) => hour);

/** cells: [{ weekday: 0, hour: 17, average: 536.6 }, ...] */
export default function Heatmap({ cells }) {
  const [active, setActive] = useState(null);
  const highest = Math.max(...cells.map((cell) => cell.average));
  const busiest = cells.find((cell) => cell.average === highest);
  const find = (weekday, hour) => cells.find((c) => c.weekday === weekday && c.hour === hour);
  const color = (cell) => STEPS[Math.min(STEPS.length - 1, Math.floor((cell.average / highest) * STEPS.length))];
  const shown = active ?? busiest;

  return (
    <div>
      <p className="readout" aria-live="off">
        <strong>{number(shown.average)}</strong> rentals per hour on {WEEKDAYS[shown.weekday]}s at {hourName(shown.hour)}
        {!active && ", the busiest slot"}
      </p>
      <div className="scroll">
        <table className="heatmap" onMouseLeave={() => setActive(null)}>
          <caption className="hidden">Average rentals per hour for each weekday and hour</caption>
          <thead>
            <tr>
              <td />
              {HOURS.map((hour) => <th key={hour} scope="col">{hour % 3 === 0 ? hourName(hour) : <span className="hidden">{hourName(hour)}</span>}</th>)}
            </tr>
          </thead>
          <tbody>
            {WEEKDAYS.map((name, weekday) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                {HOURS.map((hour) => {
                  const cell = find(weekday, hour);
                  return cell ? (
                    <td key={hour} style={{ background: color(cell) }}
                      className={cell === shown ? "active" : undefined}
                      onMouseEnter={() => setActive(cell)} onClick={() => setActive(cell)}>
                      <span className="hidden">{number(cell.average)}</span>
                    </td>
                  ) : <td key={hour} className="missing"><span className="hidden">No data</span></td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="scale" aria-hidden="true">
        0 {STEPS.map((step) => <span key={step} style={{ background: step }} />)} {number(highest)}
      </p>
    </div>
  );
}
