from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_ultrafiltration_api():
    resp = client.post("/api/v1/chemistry/ultrafiltration/simulate", json={"transmembrane_pressure_kpa": 200.0})
    assert resp.status_code == 200
    data = resp.json()
    assert "operating_flux_lmh" in data
    assert "is_gel_polarized" in data
