from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_flare_stack_api():
    resp = client.post("/api/v1/chemistry/flare-stack/simulate", json={"distance_from_flame_m": 100.0})
    assert resp.status_code == 200
    data = resp.json()
    assert "heat_flux_kw_m2" in data
    assert "safe_for_continuous_work" in data
