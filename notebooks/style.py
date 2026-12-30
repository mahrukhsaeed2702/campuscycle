"""Shared chart style and data loading for the EDA notebooks."""

from pathlib import Path

import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns
from matplotlib.colors import LinearSegmentedColormap

ROOT = Path(__file__).resolve().parent.parent
FIGURES = ROOT / "notebooks" / "figures"

BLUE, ORANGE, AQUA = "#257de0", "#f47230", "#00b894"
INK, MUTED, GRID = "#191919", "#666666", "#e6e6e6"

DAY_COLORS = {"Working day": BLUE, "Weekend": ORANGE, "Holiday": AQUA}
YEAR_COLORS = {2011: "#9ec5f3", 2012: BLUE}
DEMAND_MAP = LinearSegmentedColormap.from_list("demand", ["#eef5fd", BLUE, "#0b2f5c"])
CORR_MAP = LinearSegmentedColormap.from_list("corr", [ORANGE, "#f2f2f2", BLUE])


def set_style():
    sns.set_theme(style="white", rc={
        "figure.dpi": 110, "figure.constrained_layout.use": True,
        "axes.spines.top": False, "axes.spines.right": False,
        "axes.spines.left": False, "axes.edgecolor": "#bbbbbb",
        "axes.titlelocation": "left", "axes.titleweight": "bold",
        "axes.titlesize": 12, "axes.titlepad": 12, "axes.labelcolor": MUTED,
        "text.color": INK, "xtick.color": MUTED, "ytick.color": MUTED,
        "axes.grid": True, "axes.grid.axis": "y", "grid.color": GRID,
        "axes.axisbelow": True, "legend.frameon": False,
    })


def load_data():
    return pd.read_csv(ROOT / "data" / "processed" / "bikes_clean.csv",
                       parse_dates=["datetime"])


def save(fig, name):
    """Save a chart for the report and README."""
    FIGURES.mkdir(exist_ok=True)
    fig.savefig(FIGURES / f"{name}.png", dpi=150, facecolor="white")
