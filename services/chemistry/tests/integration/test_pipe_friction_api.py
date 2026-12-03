from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_pipe_friction_api():
    resp = client.post("/api/v1/chemistry/pipe-friction/simulate", json={"velocity_m_s": 3.0})
    assert resp.status_code == 200
    data = resp.json()
    assert "darcy_friction_factor" in data
    assert "pressure_drop_kpa" in data
