from fastapi.testclient import TestClient

from app.server import create_app

client = TestClient(create_app())


def test_refrigeration_cycle_simulate_endpoint():
    payload = {
        "evaporator_temp_c": -10.0,
        "condenser_temp_c": 40.0,
        "cooling_load_kw": 35.0,
        "compressor_efficiency": 0.72,
    }
    resp = client.post("/api/v1/chemistry/refrigeration-cycle/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["cop_carnot"] > data["cop_actual"]
    assert len(data["curve"]) == 8


def test_refrigeration_cycle_validation_error():
    resp = client.post(
        "/api/v1/chemistry/refrigeration-cycle/simulate",
        json={"compressor_efficiency": 1.5},
    )
    assert resp.status_code == 422
