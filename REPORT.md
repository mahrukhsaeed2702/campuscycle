# CampusCycle project report

Mahrukh and Sania. Introduction to Data Science, Dr. Muhammad Nadeem Majeed.

[Live dashboard](https://campuscycle-nmts.onrender.com) · [Source code](https://github.com/mahrukhsaeed2702/campuscycle)

## 1. Problem and goal

Bike-sharing demand changes strongly by hour, weather and season. An operator who understands these
changes can place bikes before the rush and plan repairs for quiet hours. We built a web application
that explains past demand, estimates hourly demand, and answers questions from documents with sources.

## 2. Data

We used `train.csv` from Kaggle's Bike Sharing Demand: 10,886 hourly records from Washington, D.C.,
January 2011 to December 2012. Kaggle's `test.csv` has no rental counts, so it cannot be used to
measure accuracy. The data covers only days 1 to 19 of each month.

There were no missing values or duplicate timestamps, but we found two sensor faults:

| Problem | Hours | Decision |
| --- | --- | --- |
| Humidity of 0% all day on 10 March 2011 | 22 | Replaced with the median for the same month and weather |
| "Feels like" temperature stuck at 12.12 °C on 17 August 2012 | 24 | Estimated from the real temperature (correlation 0.99) |

We kept 300 very busy hours that a simple outlier rule would remove, because they fall at
realistic busy times. All decisions are in [data/CLEANING.md](data/CLEANING.md).

## 3. What the data shows

**Time matters most.** Working days peak at 8 am and 5 pm, and weekends around 1 pm. The average level
is almost the same (193 and 189 rentals per hour), so averages alone hide this difference.

![Demand by hour and type of day](notebooks/figures/02_hourly_by_day_type.png)

**Rain has a large effect.** A simple average shows 119 rentals per hour in rain or snow and 205 when it is
clear. Rain may be more common at some times, so we compared each rainy hour with clear hours of the
same year, month, hour and working-day status. Demand was about 43% lower. In mist it was only about 8% lower.

![Fair weather comparison](notebooks/figures/11_fair_weather_comparison.png)

**Other patterns.** Demand grew 65% in one year. It rises with temperature and levels off above about
30 °C. Registered users make 81% of rentals. Between 9 am and 5 pm, demand is 257 to 307 rentals per
hour at up to 80% humidity and 162 above it.

These are associations. They do not prove causes.

## 4. Demand model

We used linear regression with a chronological split: training on January 2011 to July 2012 (8,607 hours)
and testing on August to December 2012 (2,279 hours). A random split would let the model learn from
the future. We chose between versions using two validation periods inside the training data.

`casual` and `registered` add up to the target, so using them would be data leakage. We left them out.

| Model | MAE | RMSE | R² |
| --- | --- | --- | --- |
| Baseline: past average for that hour and day type | 97.5 | 140.0 | 0.587 |
| Simple: hour as a plain number | 138.6 | 184.4 | 0.284 |
| Hour as a category | 97.8 | 133.0 | 0.627 |
| Hour combined with working day | 74.0 | 100.6 | 0.787 |
| **Final: adds squared temperature and a log target** | **40.9** | **65.1** | **0.911** |
| Random forest, not tuned (for comparison) | 49.2 | 75.7 | 0.879 |

The simple model was worse than the baseline because it treats the hour as a straight line. The
improvement came from features that the EDA suggested, not from a more complex algorithm.

![One test week](ml/results/test_week.png)

**Where it is weak.** The average error is largest at 8 am (about 95 rentals). It is 74 in rain or snow,
compared with 39 in clear hours. The model treats every holiday like a weekend: on 12 November 2012 at 8 am it
predicted 147 rentals and the actual number was 540. Validation error (59.4) was higher than test error (40.9), so
accuracy depends on the period.

## 5. Knowledge assistant

The assistant uses Retrieval-Augmented Generation, so answers come from our documents and not only from the
language model's memory.

1. **Documents:** seven notes in our own words on studies, a planning guide and the dataset, two
   project documents, and facts calculated from the data.
2. **Chunks:** split at headings, then at 700 characters with an overlap of 100.
3. **Embeddings:** WordLlama, a small model that fits the free server.
4. **Retrieval:** FAISS finds chunks with a similar meaning and BM25 finds the same words. The best five are used.
5. **Answer:** a language model on Groq writes an answer from those chunks only and cites them.

The program removes references that do not exist and does not show an answer without any reference.
Questions outside the documents are refused. In our retrieval test, a correct passage was among the
best five for all 20 questions. We wrote those questions ourselves, so this is a basic check.

**Limits.** The documents are short notes, and two are based only on abstracts. The language model can
still word something inaccurately, so the app shows the passage behind each answer.

## 6. Application

A FastAPI backend filters the data, makes predictions and runs the assistant. A React frontend shows the
results with Recharts. The backend runs in Docker as a Render Web Service, and the frontend is a Render Static
Site. There are 27 automated tests for the filters, predictions, input checks and assistant.

## 7. Limits and future work

- Two years from one city cannot show long-term trends, so the app refuses dates outside 2011 and 2012.
  Newer data would allow real forecasts.
- Separate inputs for holidays could reduce the errors on those days.
- Live weather data could fill in the prediction form.
- The assistant would benefit from more documents and a larger test.

## 8. Who did what

| Member | Main work |
| --- | --- |
| Mahrukh | Data cleaning, time-pattern EDA, model, API, Explore, Predictions and About pages, Docker and Render |
| Sania | Weather and season EDA, knowledge base, RAG assistant, Overview, Findings and Assistant pages |

We used Claude to help write, debug and explain code, as the project guidelines allow.

## Sources

- Kaggle, [Bike Sharing Demand](https://www.kaggle.com/c/bike-sharing-demand)
- Fanaee-T, H. (2013). [Bike Sharing](https://doi.org/10.24432/C5W894). UCI Machine Learning Repository. CC BY 4.0
- The assistant's sources are listed in [knowledge/README.md](knowledge/README.md)
