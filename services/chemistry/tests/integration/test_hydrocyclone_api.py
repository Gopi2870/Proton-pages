from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_hydrocyclone_api():
    resp = client.post("/api/v1/chemistry/hydrocyclone/simulate", json={"inlet_pressure_kpa": 180.0})
    assert resp.status_code == 200
    data = resp.json()
    assert "cut_size_d50c_um" in data
    assert "volumetric_throughput_m3_h" in data
