from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_centrifugal_pump_api():
    resp = client.post("/api/v1/chemistry/centrifugal-pump/simulate", json={"target_speed_rpm": 1800.0})
    assert resp.status_code == 200
    data = resp.json()
    assert "scaled_flow_m3_h" in data
    assert "brake_power_kw" in data
