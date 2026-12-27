# Data

Source: [Bike Sharing Demand, Kaggle](https://www.kaggle.com/c/bike-sharing-demand)

## Download

1. Sign in to Kaggle and open the competition's **Data** tab.
2. Read and accept the competition rules.
3. Download the files and unzip them.
4. Put `train.csv` and `test.csv` in `data/raw/`.

Raw files are not committed to Git. Check the competition rules before sharing any data.

## Columns

Confirmed against the downloaded files. Cleaning decisions are in [CLEANING.md](CLEANING.md).

| Column | Meaning |
| --- | --- |
| `datetime` | Hourly timestamp |
| `season` | 1 Jan-Mar, 2 Apr-Jun, 3 Jul-Sep, 4 Oct-Dec |
| `holiday` | 1 if the day is a holiday |
| `workingday` | 1 if neither weekend nor holiday |
| `weather` | 1 clear to 4 heavy rain or snow |
| `temp` | Temperature, Celsius |
| `atemp` | "Feels like" temperature, Celsius |
| `humidity` | Relative humidity |
| `windspeed` | Wind speed |
| `casual` | Rentals by unregistered users (train only) |
| `registered` | Rentals by registered users (train only) |
| `count` | Total rentals, the prediction target (train only) |

`casual` + `registered` = `count`, so neither may be used as a model input.
