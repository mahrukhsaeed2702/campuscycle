import { API_URL, useApi } from "../api.js";
import Section from "../components/Section.jsx";
import { dateName, number } from "../format.js";

export default function About() {
  const summary = useApi("/api/summary");
  const data = summary.data;
  return (
    <div className="prose">
      <h1>About CampusCycle</h1>
      <p>
        CampusCycle shows how time, weather, holidays and seasons affect bicycle-sharing demand, and estimates how many
        bikes will be rented in a given hour. It is a semester project for Introduction to Data Science by Mahrukh and Sania.
      </p>

      <Section title="The data" state={summary}>
        {data && <p>
          {number(data.hours)} hourly records from {dateName(data.first_date)} to {dateName(data.last_date)}, from the
          Capital Bikeshare system in Washington, D.C.
        </p>}
        <p>
          We used the <a href="https://www.kaggle.com/c/bike-sharing-demand">Kaggle Bike Sharing Demand</a> files. The
          original source is Fanaee-T, H. (2013), <a href="https://doi.org/10.24432/C5W894">Bike Sharing</a>, UCI Machine
          Learning Repository, licensed under CC BY 4.0. We repaired 46 faulty sensor readings and added calendar labels.
        </p>
      </Section>

      <Section title="The model">
        <p>
          Demand is estimated with linear regression in Scikit-learn. It uses the hour, type of day, season, weather,
          temperature, humidity, wind speed and year. We trained it on earlier months and tested it on later ones, so the
          scores show how it handles a period it has not seen.
        </p>
      </Section>

      <Section title="Limits to keep in mind">
        <ul>
          <li>The data covers days 1 to 19 of each month, so monthly totals are incomplete. We compare hourly averages instead.</li>
          <li>It describes one city in 2011 and 2012. Other cities and years may behave differently.</li>
          <li>Predictions are estimates from past data, not a live operational forecast.</li>
          <li>Patterns show what happens together. They do not prove that one thing causes another.</li>
        </ul>
      </Section>

      <Section title="How it is built">
        <p>
          Pandas and NumPy prepare the data. A FastAPI server calculates every number shown here, and this React site
          displays it with Recharts. See the <a href="https://github.com/mahrukhsaeed2702/campuscycle">source code</a> or
          the <a href={`${API_URL}/docs`}>API documentation</a>.
        </p>
      </Section>
    </div>
  );
}
