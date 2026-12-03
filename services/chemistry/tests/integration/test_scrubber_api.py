from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_scrubber_api():
    resp = client.post("/api/v1/chemistry/scrubber/simulate", json={"throat_velocity_m_s": 80.0})
    assert resp.status_code == 200
    data = resp.json()
    assert "collection_efficiency" in data
    assert "pressure_drop_kpa" in data
