import { useEffect, useState } from "react";
import { useApi } from "../api.js";
import { number } from "../format.js";
import Section from "./Section.jsx";

const PAGE_SIZE = 15;
const COLUMNS = [
  ["datetime", "Date and hour"], ["season_name", "Season"], ["day_type", "Day"], ["weather_name", "Weather"],
  ["temp", "Temp °C"], ["humidity", "Humidity %"], ["windspeed", "Wind"],
  ["casual", "Casual"], ["registered", "Registered"], ["count", "Total"],
];
const TEXT = ["datetime", "season_name", "day_type", "weather_name"];

export default function RecordsTable({ filters }) {
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState({ sort: "datetime", descending: false });
  const [page, setPage] = useState(1);

  // Wait until typing pauses before asking the server
  useEffect(() => {
    const timer = setTimeout(() => setSearch(typed.trim()), 300);
    return () => clearTimeout(timer);
  }, [typed]);

  // A new filter, search or order starts again from page 1
  const filterKey = JSON.stringify(filters);
  useEffect(() => setPage(1), [filterKey, search, sort]);

  const state = useApi("/api/records", { ...filters, ...sort, search, page, page_size: PAGE_SIZE });
  const total = state.data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function sortBy(column) {
    // First click on a number shows the largest first
    const flip = sort.sort === column ? !sort.descending : !TEXT.includes(column);
    setSort({ sort: column, descending: flip });
  }

  return (
    <Section title="Hourly records" state={state}>
      <label className="search">Search by date, season, day or weather
        <input type="search" placeholder="2012-09-12" value={typed} onChange={(e) => setTyped(e.target.value)} />
      </label>
      {total === 0 ? <p className="empty">No records found. Try a shorter search or clear the filters.</p> : (
        <div className="scroll">
          <table className="data">
            <thead>
              <tr>
                {COLUMNS.map(([key, name]) => {
                  const on = sort.sort === key;
                  return (
                    <th key={key} scope="col" className={TEXT.includes(key) ? undefined : "number"}
                      aria-sort={on ? (sort.descending ? "descending" : "ascending") : undefined}>
                      <button type="button" onClick={() => sortBy(key)}>
                        {name}<span aria-hidden="true" className="arrow">{on ? (sort.descending ? "▼" : "▲") : ""}</span>
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {state.data?.rows.map((row) => (
                <tr key={row.datetime}>
                  {COLUMNS.map(([key]) => TEXT.includes(key)
                    ? <td key={key}>{row[key]}</td>
                    : <td key={key} className="number">{number(row[key], ["temp", "windspeed"].includes(key) ? 1 : 0)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="pager">
        <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span>Page {number(page)} of {number(pages)}, {number(total)} records</span>
        <button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </Section>
  );
}
