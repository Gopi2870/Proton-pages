from fastapi.testclient import TestClient

from app.server import create_app

client = TestClient(create_app())


def test_cooling_tower_simulate_endpoint():
    payload = {
        "water_inlet_temp_c": 42.0,
        "water_outlet_temp_c": 28.0,
        "air_wet_bulb_temp_c": 22.0,
        "water_flow_kg_s": 50.0,
        "liquid_to_gas_ratio": 1.2,
    }
    resp = client.post("/api/v1/chemistry/cooling-tower/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["cooling_range_c"] == 14.0
    assert data["merkel_ntu"] > 0.5
    assert len(data["curve"]) == 11


def test_cooling_tower_validation_error():
    resp = client.post(
        "/api/v1/chemistry/cooling-tower/simulate",
        json={"liquid_to_gas_ratio": 0.01},
    )
    assert resp.status_code == 422
