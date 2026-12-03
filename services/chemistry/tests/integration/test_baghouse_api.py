from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_baghouse_api():
    resp = client.post("/api/v1/chemistry/baghouse/simulate", json={"gas_flow_m3_min": 600.0})
    assert resp.status_code == 200
    data = resp.json()
    assert "air_to_cloth_ratio_m_min" in data
    assert "total_pressure_drop_pa" in data
