from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_cooling_tower_api():
    resp = client.post("/api/v1/chemistry/cooling-tower/simulate", json={"liquid_to_gas_ratio": 1.4})
    assert resp.status_code == 200
    data = resp.json()
    assert "merkel_ntu" in data
    assert "approach_c" in data
