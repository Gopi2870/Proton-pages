from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_spray_dryer_simulate_endpoint():
    resp = client.post("/api/v1/chemistry/spray-dryer/simulate", json={"feed_rate_kg_h": 200.0})
    assert resp.status_code == 200
    data = resp.json()
    assert data["evaporation_rate_kg_h"] == 150.0
