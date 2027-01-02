"""Tests for the knowledge assistant. They never contact a real language model."""

import pytest
from fastapi.testclient import TestClient
from langchain_core.language_models.fake_chat_models import FakeListChatModel

from backend import rag
from backend.main import app

client = TestClient(app)

# question, and words that must be in the heading of one of the retrieved chunks
EXPECTED = [
    ("What is rebalancing and why is it needed?", "Rebalancing"),
    ("How does bad weather affect trips near Metro stations?", "Rain near Metro stations"),
    ("How many stations should a city have?", "Station density"),
    ("Are bikeshare riders safe?", "Safety"),
    ("How accurate is the model?", "Results on the test period"),
    ("How much did demand grow?", "Growth between"),
    ("Why did you use a time based split?", "Method"),
    ("Which season is busiest?", "Demand by season"),
]


@pytest.fixture(autouse=True)
def clean_start(monkeypatch):
    monkeypatch.delenv("LLM_API_KEY", raising=False)
    rag.SAVED_ANSWERS.clear()


def use_model(monkeypatch, reply):
    monkeypatch.setenv("LLM_API_KEY", "test")
    monkeypatch.setattr(rag, "language_model", lambda: FakeListChatModel(responses=[reply]))


def post(question):
    response = client.post("/api/ask", json={"question": question})
    assert response.status_code == 200
    return response.json()


@pytest.mark.parametrize("question, heading", EXPECTED)
def test_the_right_passage_is_found(question, heading):
    chunks, _ = rag.retrieve(question)
    assert any(heading in chunk.metadata["section"] for chunk in chunks)


def test_every_chunk_can_be_cited():
    for chunk in rag.CHUNKS:
        assert chunk.metadata["title"] and chunk.metadata["source"]
        assert chunk.metadata["url"].startswith("https://")


def test_without_a_key_it_shows_passages():
    body = post("What is rebalancing and why is it needed?")
    assert body["kind"] == "passages" and len(body["sources"]) == 3


def test_answer_lists_only_the_sources_it_used(monkeypatch):
    use_model(monkeypatch, "Bikes are moved between stations [1, 2]. This is made up [9].")
    body = post("What is rebalancing?")
    assert body["kind"] == "answer"
    assert [s["number"] for s in body["sources"]] == [1, 2]
    assert "[1][2]" in body["answer"] and "[9]" not in body["answer"]


def test_answer_without_references_is_not_shown(monkeypatch):
    use_model(monkeypatch, "Trust me, it is true.")
    assert post("What is rebalancing and why is it needed?")["kind"] == "passages"


def test_off_topic_question_is_refused(monkeypatch):
    assert post("Who won the football world cup?")["kind"] == "not_found"
    use_model(monkeypatch, "NOT_FOUND")
    body = post("What is the capital of France?")
    assert body["kind"] == "not_found" and body["sources"] == []


def test_a_failing_model_does_not_break_the_page(monkeypatch):
    def broken():
        raise RuntimeError("daily limit reached")
    monkeypatch.setenv("LLM_API_KEY", "test")
    monkeypatch.setattr(rag, "language_model", broken)
    assert post("What is rebalancing and why is it needed?")["kind"] == "passages"


def test_question_length_is_limited():
    assert client.post("/api/ask", json={"question": "a" * 301}).status_code == 422
    assert client.post("/api/ask", json={"question": ""}).status_code == 422
