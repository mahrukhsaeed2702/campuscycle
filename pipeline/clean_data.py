"""Step 2: clean the Kaggle data and add the features used by the whole project.

Run from the project folder:
    python pipeline/clean_data.py

Reads   data/raw/train.csv
Writes  data/processed/bikes_clean.csv
"""

from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
RAW_FILE = ROOT / "data" / "raw" / "train.csv"
CLEAN_FILE = ROOT / "data" / "processed" / "bikes_clean.csv"

# Kaggle's page calls season 1 "spring", but in the data it covers January to
# March. The original UCI dataset labels it winter, which matches the calendar.
SEASON_NAMES = {1: "Winter", 2: "Spring", 3: "Summer", 4: "Fall"}

# Only one row has weather 4 (heavy rain or snow), too few to learn from,
# so it shares a label with weather 3.
WEATHER_NAMES = {1: "Clear", 2: "Mist", 3: "Rain or snow", 4: "Rain or snow"}

BAD_ATEMP_DAY = "2012-08-17"


def load_raw(path):
    """Read the CSV and turn the datetime text into real timestamps."""
    df = pd.read_csv(path)
    df["datetime"] = pd.to_datetime(df["datetime"])
    return df.sort_values("datetime").reset_index(drop=True)


def fix_humidity(df):
    """Replace impossible 0% humidity with a typical value.

    All 22 zeros fall on one day, 2011-03-10, which was mostly rainy, so the
    sensor failed. We use the median humidity of the same month and weather.
    """
    df = df.copy()
    bad = df["humidity"] == 0
    df["humidity"] = df["humidity"].astype(float).mask(bad)  # 0 becomes missing
    month = df["datetime"].dt.to_period("M")
    typical = df.groupby([month, df["weather"]])["humidity"].transform("median")
    df["humidity"] = df["humidity"].fillna(typical)
    return df, int(bad.sum())


def fix_atemp(df):
    """Repair the "feels like" temperature on the day its sensor was stuck.

    On 2012-08-17 atemp is 12.12 for all 24 hours while temp is 26 to 34 C.
    On every other day atemp follows temp almost perfectly (correlation 0.99),
    so we fit a straight line on the good rows and use it for the bad ones.
    """
    df = df.copy()
    bad = df["datetime"].dt.strftime("%Y-%m-%d") == BAD_ATEMP_DAY
    slope, intercept = np.polyfit(df.loc[~bad, "temp"], df.loc[~bad, "atemp"], 1)
    df.loc[bad, "atemp"] = (slope * df.loc[bad, "temp"] + intercept).round(3)
    return df, int(bad.sum())


def add_features(df):
    """Add time features and readable labels.

    Only uses columns known before an hour starts, so the prediction API can
    call this same function for a future hour.
    """
    df = df.copy()
    when = df["datetime"].dt
    df["date"] = when.strftime("%Y-%m-%d")
    df["year"] = when.year
    df["month"] = when.month
    df["day"] = when.day
    df["hour"] = when.hour
    df["weekday"] = when.dayofweek  # 0 = Monday, 6 = Sunday
    df["weekday_name"] = when.day_name()
    df["is_weekend"] = (df["weekday"] >= 5).astype(int)

    df["day_type"] = np.select(
        [df["holiday"] == 1, df["is_weekend"] == 1],
        ["Holiday", "Weekend"],
        default="Working day",
    )
    df["season_name"] = df["season"].map(SEASON_NAMES)
    df["weather_name"] = df["weather"].map(WEATHER_NAMES)
    return df


def check(df):
    """Stop with an error if the cleaned data breaks any rule we rely on."""
    rules = {
        "no missing values": df.notna().all().all(),
        "no duplicate timestamps": df["datetime"].is_unique,
        "rows are in time order": df["datetime"].is_monotonic_increasing,
        "humidity is above 0 and at most 100": df["humidity"].between(1, 100).all(),
        "atemp is within 10 C of temp": ((df["temp"] - df["atemp"]).abs() < 10).all(),
        "casual + registered = count": (
            df["casual"] + df["registered"] == df["count"]
        ).all(),
        "workingday matches the calendar": (
            (df["day_type"] == "Working day") == (df["workingday"] == 1)
        ).all(),
    }
    for rule, passed in rules.items():
        print(f"  {'PASS' if passed else 'FAIL'}  {rule}")
    if not all(rules.values()):
        raise ValueError("Cleaned data failed a check, see the list above.")


def main():
    df = load_raw(RAW_FILE)
    print(f"Loaded {len(df):,} rows, {df['datetime'].min()} to {df['datetime'].max()}")

    before = len(df)
    df = df.drop_duplicates(subset="datetime")
    print(f"Duplicate timestamps removed: {before - len(df)}")

    df, n = fix_humidity(df)
    print(f"Humidity values repaired: {n}")
    df, n = fix_atemp(df)
    print(f"Feels-like temperatures repaired: {n}")

    df = add_features(df)
    print("Checks:")
    check(df)

    CLEAN_FILE.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(CLEAN_FILE, index=False)
    print(f"Saved {len(df):,} rows, {df.shape[1]} columns to {CLEAN_FILE.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
