import Section from "../components/Section.jsx";

// The charts are made with Matplotlib and Seaborn in the notebooks folder.
// After changing a notebook, copy the new pictures to public/figures.
const TOPICS = [
  {
    title: "When people ride",
    charts: [
      ["01_demand_distribution", "Histogram of hourly rentals with a long tail to the right",
        "A typical hour is quiet, but a few are extremely busy. These hours are real rush hours, so we kept them. The long tail is also why the model learns the logarithm of demand."],
      ["02_hourly_by_day_type", "Line chart of rentals by hour for working days, weekends and holidays",
        "Working days have two sharp peaks when people travel to and from work. Weekends have one wide peak in the afternoon. This is the strongest pattern in the data."],
      ["03_day_type_boxplot", "Box plot of rentals on working days, weekends and holidays",
        "The overall level is similar on every type of day. Looking only at averages would hide the difference in the chart above."],
      ["04_week_heatmap", "Heatmap of rentals by weekday and hour",
        "Bikes are needed most on weekdays before work and at the end of the afternoon. The early morning is the best time for repairs."],
      ["05_monthly_growth", "Line chart of average rentals by month for 2011 and 2012",
        "Demand grew strongly in one year and falls every winter. We compare averages, because the data has only the first 19 days of each month."],
      ["06_casual_vs_registered", "Line charts of casual and registered rentals by hour",
        "Registered riders create the commuter peaks. Casual riders appear in the afternoon and mostly on days off, which looks like leisure riding."],
    ],
  },
  {
    title: "How weather and season change demand",
    charts: [
      ["07_season", "Bar chart of average rentals by season for 2011 and 2012",
        "Winter is the quietest season and summer the busiest. Fall stays busy even though it is colder than spring."],
      ["08_temperature", "Scatter plot of rentals against temperature with an average line",
        "Warmer hours are busier until about 30 °C, where demand stops rising. Part of this is the time of day, because warm hours are usually daytime hours."],
      ["09_humidity_and_wind", "Bar charts of daytime rentals by humidity and wind speed",
        "Very humid hours are quieter and strong wind has a small effect. We used daytime hours only, because nights are both humid and quiet."],
      ["10_weather_boxplot", "Box plot of rentals in clear, misty and rainy weather",
        "Demand is lower in rain or snow. This simple comparison is not completely fair, because rain is more common in some months and hours."],
      ["11_fair_weather_comparison", "Bar chart comparing misty and rainy hours with similar clear hours",
        "Here each rainy hour is compared with clear hours from the same year, month, hour and type of day. The effect of rain is still large, while mist hardly matters."],
      ["12_correlation", "Correlation heatmap of demand, weather and time variables",
        "Temperature, hour and humidity relate most to demand. Temperature and the “feels like” temperature are almost the same, so the model uses only one of them."],
    ],
  },
];

export default function Findings() {
  return (
    <>
      <h1>What the data shows</h1>
      <p className="lead">
        Twelve charts from our exploratory data analysis, made with Matplotlib and Seaborn. These patterns show what
        happens together. They do not prove that one thing causes another.
      </p>
      {TOPICS.map((topic) => (
        <Section key={topic.title} title={topic.title}>
          <div className="figures">
            {topic.charts.map(([file, alt, text]) => (
              <figure key={file}>
                <a href={`figures/${file}.webp`} target="_blank" rel="noreferrer">
                  <img src={`figures/${file}.webp`} alt={alt} loading="lazy" />
                </a>
                <figcaption>{text}</figcaption>
              </figure>
            ))}
          </div>
        </Section>
      ))}
    </>
  );
}
