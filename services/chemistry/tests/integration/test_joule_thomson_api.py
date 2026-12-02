from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_joule_thomson_simulate_endpoint():
    resp = client.post("/api/v1/chemistry/joule-thomson/simulate", json={"gas": "nitrogen"})
    assert resp.status_code == 200
    assert resp.json()["temp_change_c"] < 0
