"""Step 4: train, compare and save the demand model.

Run from the project folder:
    python -m ml.train_model

Method
1. Split by time: train on the past, test on the future (August 2012 onwards).
2. Compare models using validation periods inside the training data.
3. Measure the chosen model once on the test period.
4. Retrain it on all data and save it for the API.
"""

import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer, TransformedTargetRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder

from ml.features import CATEGORIES, NUMBERS, add_model_inputs

ROOT = Path(__file__).resolve().parent.parent
DATA_FILE = ROOT / "data" / "processed" / "bikes_clean.csv"
MODEL_FILE = ROOT / "ml" / "model.joblib"
RESULTS = ROOT / "ml" / "results"

TEST_START = "2012-08-01"
VALIDATION = [("2012-02-01", "2012-05-01"), ("2012-05-01", "2012-08-01")]
WEATHER = ["temp", "humidity", "windspeed"]


def linear_model(categories, numbers, log_target=False):
    """One-hot encode the categories, keep the numbers, fit a linear regression."""
    encoder = OneHotEncoder(drop="first", handle_unknown="ignore")
    columns = ColumnTransformer([("categories", encoder, categories),
                                 ("numbers", "passthrough", numbers)])
    model = make_pipeline(columns, LinearRegression())
    if log_target:  # learn log(1 + count), then convert predictions back
        model = TransformedTargetRegressor(model, func=np.log1p, inverse_func=np.expm1)
    return model


# name: (input columns, model). Each row adds one idea from the EDA.
MODELS = {
    "Linear: simple": (
        ["season", "weather_name", *WEATHER, "hour", "workingday", "year"],
        linear_model(["season", "weather_name"], [*WEATHER, "hour", "workingday", "year"])),
    "Linear: hour as category": (
        ["season", "weather_name", "hour", *WEATHER, "workingday", "year"],
        linear_model(["season", "weather_name", "hour"], [*WEATHER, "workingday", "year"])),
    "Linear: hour x working day": (
        [*CATEGORIES, *WEATHER, "year"],
        linear_model(CATEGORIES, [*WEATHER, "year"])),
    "Linear: final": (
        [*CATEGORIES, *NUMBERS],
        linear_model(CATEGORIES, NUMBERS, log_target=True)),
}


def score(actual, predicted):
    return {
        "mae": round(float(mean_absolute_error(actual, predicted)), 1),
        "rmse": round(float(root_mean_squared_error(actual, predicted)), 1),
        "r2": round(float(r2_score(actual, predicted)), 3),
    }


def baseline_predict(train, test):
    """No machine learning: the past average for that hour and type of day."""
    averages = train.groupby("hour_workingday")["count"].mean()
    return test["hour_workingday"].map(averages)


def fit_predict(name, train, test):
    columns, model = MODELS[name]
    model.fit(train[columns], train["count"])
    # Rentals cannot be negative, so cut predictions off at zero.
    return np.maximum(model.predict(test[columns]), 0)


def forest_predict(train, test):
    """A more flexible model, only to see how much a linear model misses."""
    columns = ["hour", "workingday", "month", "year", "weather", *WEATHER]
    forest = RandomForestRegressor(200, min_samples_leaf=2, random_state=0, n_jobs=-1)
    return forest.fit(train[columns], train["count"]).predict(test[columns])


def choose_model(train):
    """Pick the model with the lowest average error on the validation periods."""
    errors = {name: [] for name in MODELS}
    for start, end in VALIDATION:
        past = train[train["datetime"] < start]
        period = train[(train["datetime"] >= start) & (train["datetime"] < end)]
        for name in MODELS:
            predicted = fit_predict(name, past, period)
            errors[name].append(mean_absolute_error(period["count"], predicted))
    averages = {name: round(float(np.mean(e)), 1) for name, e in errors.items()}
    return min(averages, key=averages.get), averages


def main():
    df = pd.read_csv(DATA_FILE, parse_dates=["datetime"])
    df = add_model_inputs(df)
    train = df[df["datetime"] < TEST_START]
    test = df[df["datetime"] >= TEST_START].copy()
    print(f"Train: {len(train):,} hours   Test: {len(test):,} hours ({len(test) / len(df):.0%})")

    best, validation = choose_model(train)
    print("\nAverage validation MAE:")
    for name, error in validation.items():
        print(f"  {name:<28}{error:>7}")
    print("Chosen:", best)

    results = {"Baseline: past average": score(test["count"], baseline_predict(train, test))}
    for name in MODELS:
        results[name] = score(test["count"], fit_predict(name, train, test))
    results["Reference: random forest"] = score(test["count"], forest_predict(train, test))
    print("\nTest results:")
    print(pd.DataFrame(results).T.to_string())

    # Look at the errors of the chosen model
    test["predicted"] = fit_predict(best, train, test).round(1)
    test["error"] = test["predicted"] - test["count"]
    by_hour = test.groupby("hour").agg(mae=("error", lambda e: e.abs().mean()),
                                       bias=("error", "mean")).round(1).reset_index()
    by_weather = test.groupby("weather_name").agg(
        mae=("error", lambda e: e.abs().mean()), bias=("error", "mean"),
        average_demand=("count", "mean"), hours=("count", "size")).round(1).reset_index()

    # 80% of test hours had actual / predicted between these two ratios
    low, high = ((test["count"] + 1) / (test["predicted"] + 1)).quantile([0.1, 0.9])

    metrics = {
        "chosen_model": best,
        "train_period": [str(train["datetime"].min()), str(train["datetime"].max())],
        "test_period": [str(test["datetime"].min()), str(test["datetime"].max())],
        "train_rows": len(train), "test_rows": len(test),
        "validation_mae": validation, "test": results,
        "error_by_hour": by_hour.to_dict("records"),
        "error_by_weather": by_weather.to_dict("records"),
        "range_ratio": [round(float(low), 3), round(float(high), 3)],
    }
    RESULTS.mkdir(parents=True, exist_ok=True)
    (RESULTS / "metrics.json").write_text(json.dumps(metrics, indent=2))
    test[["datetime", "count", "predicted"]].to_csv(RESULTS / "test_predictions.csv", index=False)

    # The scores above come from unseen months. The saved model may use all data.
    columns, model = MODELS[best]
    model.fit(df[columns], df["count"])
    joblib.dump({"model": model, "columns": columns}, MODEL_FILE)
    print(f"\nSaved {MODEL_FILE.relative_to(ROOT)} and ml/results/")


if __name__ == "__main__":
    main()
