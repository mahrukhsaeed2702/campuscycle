# Demand model

Code: `ml/features.py`, `ml/train_model.py`, `ml/plot_results.py`.

```bash
python -m ml.train_model    # trains, evaluates, writes ml/model.joblib and ml/results/
python -m ml.plot_results   # redraws the charts
```

`ml/model.joblib` is not committed. It is recreated by the first command, so it always
matches the installed Scikit-learn version.

## Target and inputs

Target: `count`, rentals in one hour.

| Input | Type | Why (from the EDA) |
| --- | --- | --- |
| Hour x working day | Category (48 values) | Working days have two commuter peaks, days off have one |
| Season | Category | Winter is quietest |
| Weather | Category | Demand is about 43% lower in rain or snow |
| Temperature and its square | Number | Demand rises, then levels off above 30 C |
| Humidity, wind speed | Number | Very humid hours are quieter |
| Year | Number | Demand grew 65% |

Left out: `casual` and `registered` (they add up to the target, so using them is leakage) and
`atemp` (0.99 correlation with `temp`).

## Method

- **Chronological split.** Train: January 2011 to July 2012 (8,607 hours). Test: August to
  December 2012 (2,279 hours). A random split would let the model learn from the future.
- **Choosing a model.** Candidates were compared on two validation periods inside the training
  data (February to April and May to July 2012). The test period was not used to choose.
- **Log target.** The final model learns `log(1 + count)`. Demand is skewed, and effects are
  closer to percentages ("rain lowers demand by x%") than to fixed amounts.
- **Saved model.** After evaluation, the same model is retrained on all the data for the API.
  The scores below come from the version that never saw the test months.

## Results on the test period

| Model | MAE | RMSE | R2 |
| --- | --- | --- | --- |
| Baseline: past average for that hour and day type | 97.5 | 140.0 | 0.587 |
| Linear: simple (hour as a plain number) | 138.6 | 184.4 | 0.284 |
| Linear: hour as category | 97.8 | 133.0 | 0.627 |
| Linear: hour x working day | 74.0 | 100.6 | 0.787 |
| **Linear: final (squared temperature, log target)** | **40.9** | **65.1** | **0.911** |
| Reference: random forest, not tuned | 49.2 | 75.7 | 0.879 |

The simple linear model is **worse than the baseline**. It treats hour as a straight line, but
demand goes up and down twice a day. Good features fixed this, not a more complex algorithm.

## Where the model is weak

- **Busy hours.** The average error is about 95 rentals at 8 am and 88 at 6 pm. For the busiest fifth of hours the
  model predicts about 13 too few on average.
- **Rain or snow.** Average error is 74, against about 38 in clear or misty hours, with only 153
  such hours in the test period.
- **Unusual days.** On 12 November 2012 (a holiday) at 8 am it predicted 147 and the actual was 540.
  Many people seem to have commuted anyway, but the model treats every holiday like a weekend.
- **Season of the test.** Validation error was higher (59.4) than test error (40.9), so accuracy
  depends on the period. Do not read 0.911 as a guarantee.
- **Years.** It only knows 2011 and 2012. The API refuses dates outside that range.

Predictions are model estimates from historical data, not a live operational forecast.
