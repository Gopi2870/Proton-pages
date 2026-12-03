from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_ball_mill_api():
    resp = client.post("/api/v1/chemistry/ball-mill/simulate", json={"throughput_tph": 150.0})
    assert resp.status_code == 200
    data = resp.json()
    assert "specific_energy_kwh_t" in data
    assert "motor_power_kw" in data
