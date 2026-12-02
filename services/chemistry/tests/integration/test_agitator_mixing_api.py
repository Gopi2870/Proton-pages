from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_agitator_mixing_simulate_endpoint():
    resp = client.post("/api/v1/chemistry/agitator-mixing/simulate", json={"impeller_speed_rpm": 120.0})
    assert resp.status_code == 200
    data = resp.json()
    assert data["power_number_np"] == 5.0
    assert len(data["curve"]) == 8
