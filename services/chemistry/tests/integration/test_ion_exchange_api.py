from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_ion_exchange_simulate_endpoint():
    resp = client.post("/api/v1/chemistry/ion-exchange/simulate", json={"bed_volume_l": 50.0})
    assert resp.status_code == 200
    data = resp.json()
    assert data["bed_volumes_treated"] > 50
    assert len(data["curve"]) == 13
