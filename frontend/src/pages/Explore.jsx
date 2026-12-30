import { useState } from "react";
import { useApi } from "../api.js";
import { Bars, Lines } from "../components/Charts.jsx";
import Filters, { NO_FILTERS } from "../components/Filters.jsx";
import Heatmap from "../components/Heatmap.jsx";
import RecordsTable from "../components/RecordsTable.jsx";
import Section from "../components/Section.jsx";
import { COLORS, MONTHS, dateName, hourName, number, percent } from "../format.js";

/** Recharts needs one row per x value, with one column per line. */
function toLines(items, xKey, lineKey) {
  const rows = new Map();
  for (const item of items) {
    const row = rows.get(item[xKey]) ?? { x: item[xKey] };
    row[item[lineKey]] = item.average;
    rows.set(item[xKey], row);
  }
  return [...rows.values()].sort((a, b) => a.x - b.x);
}

const toBars = (items, key) => items.map((item) => ({ x: item[key], y: item.average }));
const linesFor = (items, key) => [...new Set(items.map((item) => item[key]))]
  .map((name) => ({ key: String(name), color: COLORS[name] }));

function Totals({ data }) {
  const items = [
    ["Total rentals", number(data.total_rentals)],
    ["Average per hour", number(data.average_per_hour)],
    ["Average per day", number(data.average_per_day)],
    ["Busiest hour of day", hourName(data.peak_hour)],
    ["Registered riders", percent(data.registered_share)],
  ];
  return (
    <>
      <dl className="totals">
        {items.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
      </dl>
      <p className="note">
        {number(data.hours)} hours across {number(data.days)} days, {dateName(data.first_date)} to {dateName(data.last_date)}.
        Busiest single hour: {number(data.busiest_hour.count)} rentals on {dateName(data.busiest_hour.datetime)} at{" "}
        {hourName(Number(data.busiest_hour.datetime.slice(11, 13)))}. The data covers days 1 to 19 of each month.
      </p>
    </>
  );
}

export default function Explore() {
  const [filters, setFilters] = useState(NO_FILTERS);
  const options = useApi("/api/options");
  const summary = useApi("/api/summary", filters);
  const charts = useApi("/api/charts", filters);
  const data = charts.data;
  const empty = data?.hourly.length === 0;

  return (
    <>
      <h1>Explore demand</h1>
      {options.data && <Filters options={options.data} filters={filters} onChange={setFilters} />}

      <Section title="Totals" state={summary} empty={summary.data?.hours === 0}>
        {summary.data?.hours > 0 && <Totals data={summary.data} />}
      </Section>

      <Section title="The week, hour by hour" state={charts} empty={empty}
        note="Darker means busier. Point at a square, or tap it, to read its value.">
        {data && !empty && <Heatmap cells={data.heatmap} />}
      </Section>

      {data && !empty && (
        <>
          <Section title="Average rentals by hour" state={charts}>
            <Lines rows={toLines(data.hourly, "hour", "day_type")} xName={hourName}
              lines={linesFor(data.hourly, "day_type")} />
          </Section>
          <Section title="Average rentals per hour, by month" state={charts}>
            <Lines rows={toLines(data.monthly, "month", "year")} xName={(month) => MONTHS[month - 1]}
              lines={linesFor(data.monthly, "year")} dots />
          </Section>
          <div className="pair">
            <Section title="By weather" state={charts}>
              <Bars rows={toBars(data.weather, "weather_name")} color={COLORS.bar} name="Rentals per hour" />
            </Section>
            <Section title="By season" state={charts}>
              <Bars rows={toBars(data.season, "season_name")} color={COLORS.bar} name="Rentals per hour" />
            </Section>
          </div>
          <Section title="By weekday" state={charts}>
            <Bars rows={toBars(data.weekday, "weekday_name")} color={COLORS.bar} name="Rentals per hour"
              xName={(name) => String(name).slice(0, 3)} />
          </Section>
        </>
      )}

      <RecordsTable filters={filters} />
    </>
  );
}
