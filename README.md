# CampusCycle: Smart Bicycle Demand Intelligence

CampusCycle shows how time, weather, holidays and seasons affect bicycle-sharing demand,
estimates how many bikes will be rented in a given hour, and answers questions about bike
sharing with cited sources.

**[Open the live dashboard](https://campuscycle-nmts.onrender.com)** ·
[API documentation](https://campuscycle-api-6yg3.onrender.com/docs) ·
[Project report](REPORT.md)

The free backend sleeps when nobody uses it. The first visit can take about a minute.

![Overview page](docs/screenshots/overview.jpg)

## The problem

Bike-sharing operators must have bikes in the right place at the right hour. Too few bikes means
lost riders, and too many means full stations. CampusCycle helps an operator answer three questions:

1. When is demand high, and why?
2. How many bikes will an hour need under given weather?
3. What do studies and planning guides recommend?

## Main findings

- Working days have two commuter peaks, at **8 am and 5 pm**. Weekends have one, around 1 pm.
- Demand in rain or snow is about **43% lower** than in clear hours of the same year, month, hour
  and type of day.
- Average demand grew **65%** from 2011 to 2012.
- Registered users make **81%** of all rentals and create the commuter peaks.

## Features

| Page | What it does |
| --- | --- |
| Overview | Main findings and totals |
| Explore | Date, season, weather and day filters, KPIs, weekly heatmap, charts, searchable and sortable table |
| Findings | 12 Matplotlib and Seaborn charts with explanations |
| Predictions | Demand estimate for one hour, a simulator for up to 4 weather scenarios, and model accuracy |
| Assistant | Answers questions from a knowledge base and shows the sources |
| About | Data source, method and limits |

Every dashboard number comes from the API. Only the pictures on the Findings page are static:
they are the charts saved by the notebooks.

| Explore | Predictions |
| --- | --- |
| ![Explore page](docs/screenshots/explore.jpg) | ![Predictions page](docs/screenshots/predictions.jpg) |

| Scenario simulator | Assistant |
| --- | --- |
| ![Scenario simulator](docs/screenshots/scenarios.jpg) | ![Assistant page](docs/screenshots/assistant.jpg) |

## Model results

Linear regression, trained on January 2011 to July 2012 and tested on August to December 2012.

| Model | MAE | RMSE | R² |
| --- | --- | --- | --- |
| Baseline: past average for that hour and day type | 97.5 | 140.0 | 0.587 |
| Linear regression, simple | 138.6 | 184.4 | 0.284 |
| **Linear regression, final** | **40.9** | **65.1** | **0.911** |
| Random forest, not tuned (for comparison) | 49.2 | 75.7 | 0.879 |

The method, errors and limits are in [ml/MODEL.md](ml/MODEL.md).

## Architecture

```mermaid
flowchart LR
    K[Kaggle data] --> C[Cleaning<br/>Pandas, NumPy]
    C --> E[EDA notebooks<br/>Matplotlib, Seaborn]
    C --> M[Linear regression<br/>Scikit-learn]
    D[Knowledge notes] --> F[Chunks and embeddings<br/>LangChain, FAISS]
    C --> A[FastAPI in Docker<br/>Render Web Service]
    M --> A
    F --> A
    G[Language model<br/>Groq] <--> A
    A <--> R[React and Recharts<br/>Render Static Site]
```

## Technologies

| Part | Tools |
| --- | --- |
| Data and EDA | Python, Pandas, NumPy, Matplotlib, Seaborn |
| Machine learning | Scikit-learn |
| Assistant | LangChain, FAISS, BM25, WordLlama embeddings, Groq |
| Backend | FastAPI, Pytest, Docker |
| Frontend | React, Vite, Recharts |
| Hosting | Render |

## Run it on your computer

You need Python 3.11 or newer, Node.js 20.19 or newer, and Git. Linux also needs
`build-essential` and `python3-dev` if you use Python 3.14.

**1. Backend**

```bash
git clone https://github.com/mahrukhsaeed2702/campuscycle.git
cd campuscycle
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python -m ml.train_model           # creates the model file
uvicorn backend.main:app --env-file .env
```

The API runs at http://localhost:8000/docs. For written answers from the assistant, put a free
[Groq key](https://console.groq.com/keys) after `LLM_API_KEY=` in `.env`. Without a key, the
assistant shows matching passages instead.

**2. Frontend**, in a second terminal

```bash
cd frontend
npm install
npm run dev                        # http://localhost:5173
```

**3. Tests**

```bash
python -m pytest
```

**With Docker**, the backend only:

```bash
docker build -t campuscycle-api .
docker run --rm -p 8000:8000 -e PORT=8000 --env-file .env campuscycle-api
```

To repeat the data cleaning, download the Kaggle files as described in
[data/README.md](data/README.md), then run `python pipeline/clean_data.py`.

## Environment variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `LLM_API_KEY` | Backend | Key for the language model. Keep it secret |
| `FRONTEND_ORIGIN` | Backend | Address of the website that may call the API |
| `VITE_API_URL` | Frontend | Address of the API |

## API

| Endpoint | Purpose |
| --- | --- |
| `GET /api/summary` | KPIs for the chosen filters |
| `GET /api/charts` | Data for the charts |
| `GET /api/records` | Records table with search, sort and pages |
| `POST /api/predict` | Estimate for one hour |
| `POST /api/simulate` | Compare weather scenarios |
| `POST /api/ask` | Ask the assistant |

The full list is in [backend/README.md](backend/README.md).

## Folders

| Folder | Contents |
| --- | --- |
| `pipeline/` | Data cleaning |
| `data/` | Cleaned data and [cleaning decisions](data/CLEANING.md) |
| `notebooks/` | EDA notebooks and charts |
| `ml/` | Training, evaluation and results |
| `knowledge/` | Notes used by the assistant, with links to the originals |
| `backend/` | FastAPI application and tests |
| `frontend/` | React application |

## Limits

- The data covers one city in 2011 and 2012, and only days 1 to 19 of each month.
- Predictions are model estimates, not a live operational forecast. Dates outside 2011 and 2012 are refused.
- The assistant's answers are written by an AI model and can contain mistakes. Check the sources shown.

## Team

| Member | Main work |
| --- | --- |
| Mahrukh | Data cleaning, time-pattern EDA, model, API, Explore, Predictions and About pages, Docker and Render |
| Sania | Weather and season EDA, knowledge base, RAG assistant, Overview, Findings and Assistant pages |

Semester project for Introduction to Data Science, Dr. Muhammad Nadeem Majeed. We used Claude to help
write, debug and explain code, as the project guidelines allow.

## Data credit

[Bike Sharing Demand](https://www.kaggle.com/c/bike-sharing-demand), Kaggle. Original data: Fanaee-T, H. (2013).
[Bike Sharing](https://doi.org/10.24432/C5W894), UCI Machine Learning Repository, licensed under CC BY 4.0.
We repaired 46 sensor readings and added calendar labels.
