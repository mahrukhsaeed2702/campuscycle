"""Draw the model evaluation charts. Run after training:
    python -m ml.plot_results
"""

import json

import matplotlib.pyplot as plt
import pandas as pd

from ml.train_model import RESULTS
from notebooks.style import BLUE, INK, MUTED, ORANGE, set_style


def main():
    set_style()
    metrics = json.loads((RESULTS / "metrics.json").read_text())
    test = pd.read_csv(RESULTS / "test_predictions.csv", parse_dates=["datetime"])

    # 1. One test week, hour by hour
    week = test[(test["datetime"] >= "2012-09-10") & (test["datetime"] < "2012-09-17")]
    fig, ax = plt.subplots(figsize=(11, 4))
    ax.plot(week["datetime"], week["count"], color=INK, linewidth=1.5, label="Actual")
    ax.plot(week["datetime"], week["predicted"], color=ORANGE, linewidth=2, label="Predicted")
    ax.set(title="One unseen week, Monday to Sunday, September 2012",
           ylabel="Rentals per hour", ylim=(0, None))
    ax.legend(loc="upper right", ncols=2)
    ax.set_ylim(0, week[["count", "predicted"]].max().max() * 1.18)
    fig.savefig(RESULTS / "test_week.png", dpi=150)

    # 2. Actual against predicted
    fig, ax = plt.subplots(figsize=(5.5, 5.5))
    ax.scatter(test["predicted"], test["count"], s=10, alpha=0.25, color=BLUE, linewidth=0)
    top = test[["count", "predicted"]].max().max()
    ax.plot([0, top], [0, top], color=INK, linewidth=1, linestyle="--")
    ax.text(top * 0.98, top * 0.02, "Dashed line: perfect prediction", ha="right", color=MUTED)
    ax.set(title="Errors grow when demand is high",
           xlabel="Predicted rentals", ylabel="Actual rentals")
    fig.savefig(RESULTS / "actual_vs_predicted.png", dpi=150)

    # 3. Error by hour
    by_hour = pd.DataFrame(metrics["error_by_hour"])
    fig, ax = plt.subplots(figsize=(9, 4))
    ax.bar(by_hour["hour"], by_hour["mae"], color=BLUE, width=0.75)
    ax.set(title="Average error is largest at the commuter peaks", xlabel="Hour of day",
           ylabel="Average error (rentals)", xticks=range(0, 24, 2))
    fig.savefig(RESULTS / "error_by_hour.png", dpi=150)


if __name__ == "__main__":
    main()
