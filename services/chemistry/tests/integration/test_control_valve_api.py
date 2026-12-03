from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_control_valve_api():
    resp = client.post("/api/v1/chemistry/control-valve/simulate", json={"flow_rate_m3_h": 60.0})
    assert resp.status_code == 200
    data = resp.json()
    assert "required_cv_gpm" in data
    assert "required_kv_m3_h" in data
