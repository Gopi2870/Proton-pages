from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_leaching_api():
    resp = client.post("/api/v1/chemistry/leaching/simulate", json={"reaction_time_min": 45.0})
    assert resp.status_code == 200
    data = resp.json()
    assert "conversion_fraction" in data
    assert "tau_complete_min" in data
