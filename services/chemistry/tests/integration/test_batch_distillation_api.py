from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_batch_distillation_api():
    resp = client.post("/api/v1/chemistry/batch-distillation/simulate", json={"relative_volatility": 3.0})
    assert resp.status_code == 200
    data = resp.json()
    assert "distillate_moles" in data
    assert "avg_distillate_mole_fraction" in data
