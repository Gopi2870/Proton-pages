from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_msmpr_api():
    resp = client.post("/api/v1/chemistry/msmpr/simulate", json={"residence_time_min": 60.0})
    assert resp.status_code == 200
    data = resp.json()
    assert "dominant_crystal_size_um" in data
    assert "magma_density_kg_m3" in data
