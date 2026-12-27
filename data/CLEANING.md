# Data cleaning decisions

Code: `pipeline/clean_data.py`. Output: `data/processed/bikes_clean.csv`.

## Files

| File | Rows | Use |
| --- | --- | --- |
| `train.csv` | 10,886 | Everything: EDA, dashboard, model training and testing |
| `test.csv` | 6,493 | Not used. It has no rental counts, so it cannot measure accuracy |
| `sampleSubmission.csv` | 6,493 | Not used. Kaggle's submission template, every count is 0 |

`train.csv` covers days 1 to 19 of each month, from January 2011 to December 2012.
`test.csv` covers day 20 to the end of each month.

## Problems found and what we did

| Finding | Rows | Decision | Reason |
| --- | --- | --- | --- |
| Missing values | 0 | None needed | |
| Duplicate timestamps | 0 | Check kept in the script | Protects against a bad re-download |
| Humidity is 0% | 22 | Replaced with the median for the same month and weather | All on 2011-03-10, a mostly rainy day. 0% is impossible, so the sensor failed |
| "Feels like" temperature stuck at 12.12 C | 24 | Estimated from `temp` with a straight line | All on 2012-08-17, when `temp` was 26 to 34 C. Elsewhere the two have a 0.99 correlation |
| Wind speed is 0 | 1,313 | Kept | The next lowest value is 6.0, so 0 probably means "too low to measure". We cannot confirm it, so we do not invent values |
| Very high demand (above 647, the IQR limit) | 300 | Kept | Real demand: all in 2012, at commuting hours on working days or midday to evening on other days |
| Weather 4 (heavy rain or snow) | 1 | Grouped with weather 3 | One row is too few to learn from |
| Missing hours | 58 | Not filled in | Mostly 2 to 4 am. Inventing rentals would distort averages |
| Season 1 named "spring" by Kaggle | all | Labelled Winter | It covers January to March, and the UCI source calls it winter |

## Columns added

`date`, `year`, `month`, `day`, `hour`, `weekday` (0 = Monday), `weekday_name`,
`is_weekend`, `day_type` (Working day, Weekend, Holiday), `season_name`, `weather_name`.

## Limitations

- No data after day 19 of any month, so monthly totals are partial. Compare
  monthly **averages per hour**, not totals, with real-world figures.
- Total rentals grew strongly from 2011 to 2012, so the year matters to the model.
- `casual` and `registered` add up to `count`. They are used in EDA only, never as model inputs.

## Source and licence

Kaggle: [Bike Sharing Demand](https://www.kaggle.com/c/bike-sharing-demand).

Original data: Fanaee-T, H. (2013). Bike Sharing [Dataset]. UCI Machine Learning
Repository. https://doi.org/10.24432/C5W894. Licensed under CC BY 4.0. We changed
it as described above.
