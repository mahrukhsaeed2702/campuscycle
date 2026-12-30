"""Loads the trained model and makes demand estimates."""

import json
from pathlib import Path

import joblib
import pandas as pd

from ml.features import add_model_inputs
from pipeline.clean_data import add_features

ROOT = Path(__file__).resolve().parent.parent
MODEL_FILE = ROOT / "ml" / "model.joblib"
RESULTS = ROOT / "ml" / "results"

if not MODEL_FILE.exists():
    raise RuntimeError("Model not found. Run this first: python -m ml.train_model")

SAVED = joblib.load(MODEL_FILE)
METRICS = json.loads((RESULTS / "metrics.json").read_text())
WEATHER_CODES = {"Clear": 1, "Mist": 2, "Rain or snow": 3}


def predict(times, weather, temp, humidity, windspeed, holiday):
    """Estimate rentals for a list of hours that share the same weather."""
    df = pd.DataFrame({"datetime": pd.to_datetime(times)})
    weekend = df["datetime"].dt.dayofweek >= 5
    df["holiday"] = int(holiday)
    df["workingday"] = 0 if holiday else (~weekend).astype(int)
    df["season"] = (df["datetime"].dt.month - 1) // 3 + 1  # January to March is 1
    df["weather"] = WEATHER_CODES[weather]
    df["temp"], df["humidity"], df["windspeed"] = temp, humidity, windspeed

    # The same two functions that prepared the training data
    df = add_model_inputs(add_features(df))
    df["predicted"] = SAVED["model"].predict(df[SAVED["columns"]]).clip(min=0)

    low, high = METRICS["range_ratio"]
    return [{
        "datetime": row.datetime.isoformat(),
        "hour": row.hour,
        "day_type": row.day_type,
        "season": row.season_name,
        "predicted": round(row.predicted),
        "low": max(0, round((row.predicted + 1) * low - 1)),
        "high": round((row.predicted + 1) * high - 1),
    } for row in df.itertuples()]


def model_report():
    """Evaluation results for the Predictions page."""
    test = pd.read_csv(RESULTS / "test_predictions.csv")
    return {**METRICS, "test_predictions": test.to_dict("records")}
