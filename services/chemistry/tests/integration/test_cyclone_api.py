from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_cyclone_api():
    resp = client.post("/api/v1/chemistry/cyclone/simulate", json={"inlet_velocity_m_s": 20.0})
    assert resp.status_code == 200
    data = resp.json()
    assert "cut_size_d50_um" in data
    assert "collection_efficiency" in data
