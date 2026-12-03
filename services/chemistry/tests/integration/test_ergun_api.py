from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_ergun_api():
    resp = client.post("/api/v1/chemistry/ergun/simulate", json={"bed_length_m": 3.0})
    assert resp.status_code == 200
    data = resp.json()
    assert "pressure_drop_pa" in data
    assert "flow_regime" in data
