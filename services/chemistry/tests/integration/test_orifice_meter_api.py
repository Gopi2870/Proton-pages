from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_orifice_meter_api():
    resp = client.post("/api/v1/chemistry/orifice-meter/simulate", json={"differential_pressure_kpa": 40.0})
    assert resp.status_code == 200
    data = resp.json()
    assert "volumetric_flow_m3_h" in data
    assert "beta_ratio" in data
