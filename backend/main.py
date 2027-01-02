"""CampusCycle API.

Run from the project folder:
    uvicorn backend.main:app --reload
Then open http://localhost:8000/docs
"""

import os
from datetime import date, datetime, timedelta
from typing import Annotated, Literal

from fastapi import Depends, FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

from backend import data
from backend.predict import model_report, predict
from backend.rag import ask

app = FastAPI(title="CampusCycle API", version="1.0")

# Browsers block a website from calling an API on another address unless the
# API allows it. Only our own frontend is allowed.
origins = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173").split(",")
app.add_middleware(CORSMiddleware, allow_origins=[o.strip().rstrip("/") for o in origins],
                   allow_methods=["GET", "POST"], allow_headers=["*"])

Season = Literal["Winter", "Spring", "Summer", "Fall"]
Weather = Literal["Clear", "Mist", "Rain or snow"]
DayType = Literal["Working day", "Weekend", "Holiday"]
SortColumn = Literal["datetime", "season_name", "day_type", "weather_name", "temp",
                     "humidity", "windspeed", "casual", "registered", "count"]

NOTE = "Model estimate from 2011 to 2012 data, not a live operational forecast."


# ---------- Dashboard data ----------

def filtered(
    start: date | None = None,
    end: date | None = None,
    season: Annotated[list[Season] | None, Query()] = None,
    weather: Annotated[list[Weather] | None, Query()] = None,
    day_type: Annotated[list[DayType] | None, Query()] = None,
):
    """Shared by every endpoint below, so all of them filter in the same way."""
    return data.filter_data(start, end, season, weather, day_type)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/api/options")
def options():
    """Choices for the filter controls."""
    return {"first_date": data.FIRST_DATE, "last_date": data.LAST_DATE,
            "seasons": data.SEASONS, "weather": data.WEATHER, "day_types": data.DAY_TYPES}


@app.get("/api/summary")
def get_summary(df=Depends(filtered)):
    return data.summary(df)


@app.get("/api/charts")
def get_charts(df=Depends(filtered)):
    return data.charts(df)


@app.get("/api/insights")
def get_insights():
    return data.insights()


@app.get("/api/records")
def get_records(
    df=Depends(filtered),
    search: str = "",
    sort: SortColumn = "datetime",
    descending: bool = False,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 25,
):
    return data.records(df, search, sort, descending, page, page_size)


# ---------- Predictions ----------

class Conditions(BaseModel):
    weather: Weather = "Clear"
    temp: float = Field(ge=-10, le=45, description="Celsius")
    humidity: float = Field(ge=0, le=100)
    windspeed: float = Field(ge=0, le=60)
    holiday: bool = False


def check_year(value):
    if value.year not in (2011, 2012):
        raise ValueError("The model only knows 2011 and 2012. Choose a date in those years.")
    return value


class PredictionInput(Conditions):
    when: datetime
    _year = field_validator("when")(check_year)


class Scenario(Conditions):
    name: str = Field(min_length=1, max_length=40)


class SimulationInput(BaseModel):
    day: date
    scenarios: list[Scenario] = Field(min_length=1, max_length=4)
    _year = field_validator("day")(check_year)


@app.get("/api/typical-weather")
def get_typical_weather(month: Annotated[int, Query(ge=1, le=12)],
                        hour: Annotated[int, Query(ge=0, le=23)]):
    return data.typical_weather(month, hour)


@app.post("/api/predict")
def post_predict(body: PredictionInput):
    """Estimate demand for one hour."""
    result = predict([body.when.replace(tzinfo=None)], body.weather, body.temp,
                     body.humidity, body.windspeed, body.holiday)[0]
    return {**result, "note": NOTE}


@app.post("/api/simulate")
def post_simulate(body: SimulationInput):
    """Compare up to four weather scenarios across the 24 hours of one day."""
    midnight = datetime.combine(body.day, datetime.min.time())
    times = [midnight + timedelta(hours=h) for h in range(24)]
    results = []
    for s in body.scenarios:
        hours = predict(times, s.weather, s.temp, s.humidity, s.windspeed, s.holiday)
        results.append({"name": s.name, "total": sum(h["predicted"] for h in hours), "hours": hours})
    return {"day": body.day, "scenarios": results,
            "note": NOTE + " Weather is held constant all day."}


@app.get("/api/model")
def get_model():
    """How the model was tested and how accurate it was."""
    return model_report()


# ---------- Knowledge assistant ----------

class Question(BaseModel):
    question: str = Field(min_length=3, max_length=300)


@app.post("/api/ask")
def post_ask(body: Question):
    """Answer a question from the knowledge base, with sources."""
    return ask(body.question.strip())
