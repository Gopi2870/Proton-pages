from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_esp_api():
    resp = client.post("/api/v1/chemistry/esp/simulate", json={"collection_area_m2": 1500.0})
    assert resp.status_code == 200
    data = resp.json()
    assert "collection_efficiency_pct" in data
    assert "specific_collection_area_s_m" in data
