from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_flotation_api():
    resp = client.post("/api/v1/chemistry/flotation/simulate", json={"num_cells_in_series": 6})
    assert resp.status_code == 200
    data = resp.json()
    assert "bank_recovery_fraction" in data
    assert "enrichment_ratio" in data
