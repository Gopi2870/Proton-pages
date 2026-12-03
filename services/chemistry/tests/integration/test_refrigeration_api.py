from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_refrigeration_api():
    resp = client.post("/api/v1/chemistry/refrigeration/simulate", json={"cooling_load_kw": 70.0})
    assert resp.status_code == 200
    data = resp.json()
    assert "actual_cop" in data
    assert "compressor_power_kw" in data
