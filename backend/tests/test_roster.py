from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from backend.database import migrate, transaction
from backend.main import PLAYERS, app


@pytest.fixture
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setenv("RECRUITPRO_DB", str(tmp_path / "test.db"))
    migrate()
    with TestClient(app) as http:
        yield http


PROFILE = dict(
    position="Keeper",
    date_of_birth="2001-01-01",
    sex="F",
    country="Test",
    phone="555-0100",
    address="1 Test Rd",
    city="Example",
    previous_school="Test School",
    class_year="Junior",
    semester="Fall",
    scholarship="None",
    transfer=False,
    needs_tour=True,
)
PLAYER = {
    "first_name": " Alex ",
    "last_name": "Example",
    "commitment": "Interested",
    "profile": PROFILE,
}


def test_create(client: TestClient):
    assert client.post(PLAYERS, json={**PLAYER, "first_name": " "}).status_code == 422
    result = client.post(PLAYERS, json=PLAYER)
    assert result.status_code == 201
    assert result.json()["first_name"] == "Alex"
    assert client.get(PLAYERS).json() == [result.json()]


@pytest.mark.parametrize(
    "changes",
    [
        {"position": " "},
        {"date_of_birth": "2999-01-01"},
        {"highlights": ["file:///x"]},
        {"agent_email": "bad"},
        {"transfer": 1},
        {"semester": "invalid"},
        {"arrival_year": 2027},
    ],
)
def test_invalid_profile(client: TestClient, changes: dict):
    data = {**PLAYER, "profile": {**PROFILE, **changes}}
    assert client.post(PLAYERS, json=data).status_code == 422
    assert client.get(PLAYERS).json() == []


def test_progress_and_removal(client: TestClient):
    first = client.post(PLAYERS, json=PLAYER).json()
    second = client.post(PLAYERS, json=PLAYER).json()
    path = f"{PLAYERS}/{first['id']}"
    step = path + "/steps/cdf"
    for _ in range(2):
        assert client.put(step, json={"done": True}).json()["progress"] == 25
    assert client.put(path + "/steps/visa", json={"done": True}).status_code == 404
    assert client.put(step, json={"done": False}).json()["progress"] == 0
    client.put(step, json={"done": True})
    updated = client.put(path, json={**PLAYER, "commitment": "Not interested"})
    assert updated.json()["progress"] == 25
    assert updated.json()["commitment"] == "Not interested"
    assert client.delete(path).status_code == 204
    assert client.delete(path).status_code == 404
    assert client.put(path, json=PLAYER).status_code == 404
    with transaction() as db:
        assert db.execute("SELECT count(*) FROM completions").fetchone()[0] == 0
    assert client.get(PLAYERS).json() == [second]
