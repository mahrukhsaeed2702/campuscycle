"""Loads the cleaned data once and calculates everything the dashboard shows."""

from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
DATA = pd.read_csv(ROOT / "data" / "processed" / "bikes_clean.csv", parse_dates=["datetime"])

SEASONS = ["Winter", "Spring", "Summer", "Fall"]
WEATHER = ["Clear", "Mist", "Rain or snow"]
DAY_TYPES = ["Working day", "Weekend", "Holiday"]
WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
FIRST_DATE, LAST_DATE = DATA["date"].min(), DATA["date"].max()

RECORD_COLUMNS = ["datetime", "season_name", "day_type", "weather_name", "temp",
                  "humidity", "windspeed", "casual", "registered", "count"]


def filter_data(start=None, end=None, seasons=None, weather=None, day_types=None):
    """Return only the rows that match every filter. An empty filter means 'all'."""
    df = DATA
    if start:
        df = df[df["date"] >= str(start)]
    if end:
        df = df[df["date"] <= str(end)]
    if seasons:
        df = df[df["season_name"].isin(seasons)]
    if weather:
        df = df[df["weather_name"].isin(weather)]
    if day_types:
        df = df[df["day_type"].isin(day_types)]
    return df


def average(df, by):
    """Average rentals per hour for each group, as a list of dictionaries."""
    grouped = df.groupby(by)["count"].agg(average="mean", hours="size").round(1)
    return grouped.reset_index().to_dict("records")


def in_order(rows, key, order):
    return sorted(rows, key=lambda row: order.index(row[key]))


def summary(df):
    """KPI cards."""
    if df.empty:
        return {"hours": 0}
    by_hour = df.groupby("hour")["count"].mean()
    busiest = df.loc[df["count"].idxmax()]
    total = int(df["count"].sum())
    return {
        "hours": len(df),
        "days": int(df["date"].nunique()),
        "total_rentals": total,
        "average_per_hour": round(float(df["count"].mean()), 1),
        "average_per_day": round(total / df["date"].nunique(), 1),
        "registered_share": round(float(df["registered"].sum() / total), 3),
        "peak_hour": int(by_hour.idxmax()),
        "peak_hour_average": round(float(by_hour.max()), 1),
        "busiest_hour": {"datetime": busiest["datetime"].isoformat(), "count": int(busiest["count"])},
        "first_date": df["date"].min(),
        "last_date": df["date"].max(),
    }


def charts(df):
    """All dashboard charts in one response, so one filter change is one request."""
    return {
        "hourly": average(df, ["hour", "day_type"]),
        "monthly": average(df, ["year", "month"]),
        "weekday": in_order(average(df, "weekday_name"), "weekday_name", WEEKDAYS),
        "season": in_order(average(df, "season_name"), "season_name", SEASONS),
        "weather": in_order(average(df, "weather_name"), "weather_name", WEATHER),
        "day_type": in_order(average(df, "day_type"), "day_type", DAY_TYPES),
        "heatmap": average(df, ["weekday", "hour"]),
    }


def records(df, search, sort, descending, page, page_size):
    """One page of the records table."""
    df = df[RECORD_COLUMNS].copy()
    df["datetime"] = df["datetime"].dt.strftime("%Y-%m-%d %H:%M")
    if search:
        text = df["datetime"] + " " + df["season_name"] + " " + df["day_type"] + " " + df["weather_name"]
        df = df[text.str.contains(search, case=False, regex=False)]
    df = df.sort_values(sort, ascending=not descending, kind="stable")
    start = (page - 1) * page_size
    return {"total": len(df), "page": page, "page_size": page_size,
            "rows": df.iloc[start:start + page_size].to_dict("records")}


def insights():
    """Main findings for the Overview page, calculated from the full dataset."""
    year = DATA.groupby("year")["count"].mean()
    working = DATA[DATA["workingday"] == 1].groupby("hour")["count"].mean()
    weekend = DATA[DATA["day_type"] == "Weekend"].groupby("hour")["count"].mean()

    # Compare rainy hours with clear hours of the same year, month, hour and day type
    same = ["year", "month", "hour", "workingday"]
    clear = DATA[DATA["weather"] == 1].groupby(same)["count"].mean().rename("clear").reset_index()
    rain = DATA[DATA["weather_name"] == "Rain or snow"].merge(clear, on=same)

    return {
        "growth": round(float(year[2012] / year[2011] - 1), 3),
        "registered_share": round(float(DATA["registered"].sum() / DATA["count"].sum()), 3),
        "rain_change": round(float(rain["count"].mean() / rain["clear"].mean() - 1), 3),
        "morning_peak_hour": int(working.loc[:11].idxmax()),
        "evening_peak_hour": int(working.loc[12:].idxmax()),
        "weekend_peak_hour": int(weekend.idxmax()),
    }


def typical_weather(month, hour):
    """Median weather for a month and hour, used to pre-fill the prediction form."""
    rows = DATA[(DATA["month"] == month) & (DATA["hour"] == hour)]
    return rows[["temp", "humidity", "windspeed"]].median().round(1).to_dict()
