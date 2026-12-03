from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_boiler_api():
    resp = client.post("/api/v1/chemistry/boiler/simulate", json={"steam_flow_tph": 30.0})
    assert resp.status_code == 200
    data = resp.json()
    assert "thermal_efficiency_pct" in data
    assert "evaporation_ratio" in data
