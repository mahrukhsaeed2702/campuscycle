# Backend API

```bash
pip install -r requirements.txt
python -m ml.train_model              # creates the model file, needed once
uvicorn backend.main:app --reload     # http://localhost:8000/docs
python -m pytest                      # tests
```

Run every command from the project folder, not from `backend/`.

| Endpoint | Purpose |
| --- | --- |
| `GET /health` | Is the API awake? |
| `GET /api/options` | Choices for the filters |
| `GET /api/summary` | KPI cards |
| `GET /api/charts` | Data for all charts |
| `GET /api/insights` | Main findings |
| `GET /api/records` | Records table: search, sort, pages |
| `GET /api/typical-weather` | Starting values for the prediction form |
| `POST /api/predict` | Estimate for one hour |
| `POST /api/simulate` | Compare up to 4 weather scenarios over a day |
| `GET /api/model` | Model evaluation results |
| `POST /api/ask` | Knowledge assistant, answers with sources |

`summary`, `charts` and `records` accept the same filters: `start`, `end`, `season`, `weather`,
`day_type`. The last three can be repeated, for example `?season=Winter&season=Fall`.

| File | Job |
| --- | --- |
| `main.py` | Endpoints and input checks |
| `data.py` | Filtering and calculations with Pandas |
| `predict.py` | Loads the model and makes estimates |
| `rag.py` | Knowledge assistant: loads, splits, embeds, searches, answers |

## Knowledge assistant settings

Without a key the assistant still searches and shows matching passages, but does not write answers.
Copy `.env.example` to `.env`, fill in `LLM_API_KEY`, and start the server with
`uvicorn backend.main:app --reload --env-file .env`.

| Variable | Needed | Default |
| --- | --- | --- |
| `LLM_API_KEY` | For written answers | none |
| `LLM_BASE_URL` | No | `https://api.groq.com/openai/v1` |
| `LLM_MODEL` | No | `openai/gpt-oss-120b` |
