from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_belt_conveyor_api():
    resp = client.post("/api/v1/chemistry/belt-conveyor/simulate", json={"mass_flow_tph": 600.0})
    assert resp.status_code == 200
    data = resp.json()
    assert "motor_power_kw" in data
    assert "effective_belt_tension_kn" in data
