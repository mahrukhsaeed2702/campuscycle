"""Run from the project folder: python -m pytest"""

from fastapi.testclient import TestClient

from backend.data import DATA
from backend.main import app
from backend.predict import SAVED

client = TestClient(app)
SUNNY = {"weather": "Clear", "temp": 24, "humidity": 50, "windspeed": 10}


def predict(when, **changes):
    response = client.post("/api/predict", json={"when": when, **SUNNY, **changes})
    assert response.status_code == 200
    return response.json()


def test_summary_matches_the_dataset():
    body = client.get("/api/summary").json()
    assert body["total_rentals"] == DATA["count"].sum() == 2085476
    assert body["hours"] == 10886


def test_filters_change_the_result():
    body = client.get("/api/summary", params={
        "start": "2012-01-01", "season": ["Winter", "Fall"], "day_type": "Weekend"}).json()
    expected = DATA[(DATA["year"] == 2012) & DATA["season"].isin([1, 4]) & (DATA["day_type"] == "Weekend")]
    assert body["total_rentals"] == expected["count"].sum()


def test_empty_filter_result_does_not_crash():
    params = {"start": "2030-01-01"}
    assert client.get("/api/summary", params=params).json() == {"hours": 0}
    assert client.get("/api/charts", params=params).json()["hourly"] == []
    assert client.get("/api/records", params=params).json()["total"] == 0


def test_unknown_filter_is_rejected():
    assert client.get("/api/summary", params={"season": "Monsoon"}).status_code == 422


def test_heatmap_has_every_hour_of_the_week():
    assert len(client.get("/api/charts").json()["heatmap"]) == 7 * 24


def test_records_sort_search_and_pages():
    params = {"sort": "count", "descending": True, "page_size": 10}
    first = client.get("/api/records", params=params).json()["rows"]
    second = client.get("/api/records", params={**params, "page": 2}).json()["rows"]
    assert first[0]["count"] == 977
    assert first[-1]["count"] >= second[0]["count"]
    assert client.get("/api/records", params={"search": "2012-09-10"}).json()["total"] == 24


def test_prediction_follows_the_patterns_we_found():
    rush = predict("2012-06-12T17:00:00")
    assert rush["low"] < rush["predicted"] < rush["high"]
    assert rush["predicted"] > predict("2012-06-12T03:00:00")["predicted"]
    assert rush["predicted"] > predict("2012-06-12T17:00:00", weather="Rain or snow")["predicted"]
    assert rush["predicted"] > predict("2011-06-12T17:00:00")["predicted"]


def test_live_inputs_match_training_inputs():
    """A real row sent through the API must give the same answer as the dataset row."""
    from ml.features import add_model_inputs
    for index in [500, 4000, 9000]:
        row = DATA.iloc[[index]]
        direct = SAVED["model"].predict(add_model_inputs(row)[SAVED["columns"]])[0]
        r = row.iloc[0]
        live = predict(r["datetime"].isoformat(), weather=r["weather_name"], temp=r["temp"],
                       humidity=r["humidity"], windspeed=r["windspeed"], holiday=bool(r["holiday"]))
        assert live["predicted"] == round(direct)


def test_model_does_not_use_leaky_columns():
    assert not {"casual", "registered", "count"} & set(SAVED["columns"])


def test_bad_prediction_input_is_rejected():
    for bad in [{"when": "2030-01-01T10:00:00"}, {"humidity": 150}, {"weather": "Sandstorm"}]:
        body = {"when": "2012-06-12T17:00:00", **SUNNY, **bad}
        assert client.post("/api/predict", json=body).status_code == 422


def test_simulation_compares_scenarios():
    body = {"day": "2012-06-12", "scenarios": [
        {"name": "Sunny", **SUNNY}, {"name": "Rainy", **SUNNY, "weather": "Rain or snow"}]}
    sunny, rainy = client.post("/api/simulate", json=body).json()["scenarios"]
    assert len(sunny["hours"]) == 24
    assert sunny["total"] > rainy["total"]


def test_other_pages_and_cors():
    assert client.get("/api/insights").json()["growth"] > 0.6
    assert client.get("/api/model").json()["test"]["Linear: final"]["r2"] > 0.85
    assert client.get("/api/typical-weather", params={"month": 7, "hour": 14}).json()["temp"] > 25
    headers = client.get("/health", headers={"Origin": "http://localhost:5173"}).headers
    assert headers["access-control-allow-origin"] == "http://localhost:5173"
    assert "access-control-allow-origin" not in client.get("/health", headers={"Origin": "https://x.com"}).headers
