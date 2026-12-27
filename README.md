# CampusCycle: Smart Bicycle Demand Intelligence

A bicycle-sharing analytics application that shows how time, weather, holidays
and seasons affect rental demand, estimates hourly demand, and answers mobility
questions with cited sources.

Semester project, Introduction to Data Science.

## Team

| Member | Main responsibility |
| --- | --- |
| Mahrukh | Data, EDA, machine learning, analytics API |
| Sania | Knowledge base, RAG assistant, React dashboard |



## Dataset

[Bike Sharing Demand (Kaggle)](https://www.kaggle.com/c/bike-sharing-demand).
Download steps are in [data/README.md](data/README.md).

## Planned stack

- Data and EDA: Python, Pandas, NumPy, Matplotlib, Seaborn
- Machine learning: Scikit-learn
- RAG: LangChain, FAISS
- Backend: FastAPI, Docker
- Frontend: React, Recharts
- Hosting: Render

## Folder structure

| Folder | Contents |
| --- | --- |
| `data/` | Raw data (not committed) and cleaned data |
| `notebooks/` | EDA notebook and saved charts |
| `ml/` | Training script, saved model, evaluation results |
| `knowledge/` | Source documents for the RAG assistant |
| `backend/` | FastAPI application and Dockerfile |
| `frontend/` | React application |


