from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_compressor_api():
    resp = client.post("/api/v1/chemistry/compressor/simulate", json={"discharge_pressure_bar": 8.0})
    assert resp.status_code == 200
    data = resp.json()
    assert "shaft_power_kw" in data
    assert "actual_outlet_temp_c" in data
