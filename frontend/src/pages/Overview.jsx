import { Link } from "react-router-dom";
import { useApi } from "../api.js";
import { linesFor, toLines } from "../chartData.js";
import { Lines } from "../components/Charts.jsx";
import Section from "../components/Section.jsx";
import { dateName, hourName, number, percent } from "../format.js";

function Findings({ data }) {
  const items = [
    [`${hourName(data.morning_peak_hour)} and ${hourName(data.evening_peak_hour)}`,
      `Commuters create two peaks on working days. Weekends have a single one, at ${hourName(data.weekend_peak_hour)}.`],
    [`${percent(Math.abs(data.rain_change))} lower in rain or snow`,
      "Compared with clear hours in the same month, hour and type of day."],
    [`${percent(data.growth)} growth`, "Average demand rose from 2011 to 2012, and every month was busier than the year before."],
    [`${percent(data.registered_share)} registered riders`, "Members make most trips. Casual riders come out on weekend afternoons."],
  ];
  return (
    <ul className="findings">
      {items.map(([title, text]) => <li key={title}><strong>{title}</strong>{text}</li>)}
    </ul>
  );
}

export default function Overview() {
  const summary = useApi("/api/summary");
  const charts = useApi("/api/charts");
  const insights = useApi("/api/insights");
  const totals = summary.data;

  return (
    <>
      <h1>When does a city need its bikes?</h1>
      <p className="lead">
        CampusCycle studies two years of hourly bicycle rentals in Washington, D.C. to show what drives demand,
        and estimates how many bikes an hour will need.
      </p>

      <Section title="A day of demand" state={charts}
        note="Average rentals in each hour. The type of day changes when people ride more than how much they ride.">
        {charts.data && <Lines rows={toLines(charts.data.hourly, "hour", "day_type")} xName={hourName} height={340}
          lines={linesFor(charts.data.hourly, "day_type")} />}
      </Section>

      <Section title="What matters most" state={insights}>
        {insights.data && <Findings data={insights.data} />}
      </Section>

      <Section title="The data in numbers" state={summary}>
        {totals && (
          <>
            <dl className="totals">
              <div><dt>Total rentals</dt><dd>{number(totals.total_rentals)}</dd></div>
              <div><dt>Average per hour</dt><dd>{number(totals.average_per_hour)}</dd></div>
              <div><dt>Average per day</dt><dd>{number(totals.average_per_day)}</dd></div>
              <div><dt>Hours recorded</dt><dd>{number(totals.hours)}</dd></div>
            </dl>
            <p className="note">
              {dateName(totals.first_date)} to {dateName(totals.last_date)}. The data covers days 1 to 19 of each month.
            </p>
          </>
        )}
      </Section>

      <Section title="Where to go next">
        <ul className="links">
          <li><Link to="/explore">Explore demand</Link> with filters for date, season, weather and day.</li>
          <li><Link to="/findings">Read the findings</Link> from our data analysis, chart by chart.</li>
          <li><Link to="/predictions">Predict demand</Link> for an hour, or compare weather scenarios.</li>
          <li><Link to="/assistant">Ask the assistant</Link> about bike sharing and get answers with sources.</li>
        </ul>
      </Section>
    </>
  );
}
