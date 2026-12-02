from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_rotary_filter_api():
    resp = client.post("/api/v1/chemistry/rotary-filter/simulate", json={"pressure_drop_kpa": 75.0})
    assert resp.status_code == 200
    data = resp.json()
    assert "filtrate_flow_rate_m3_h" in data
    assert "cake_production_kg_h" in data
