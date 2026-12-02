from fastapi.testclient import TestClient

from app.server import create_app

client = TestClient(create_app())


def test_rankine_cycle_simulate_endpoint():
    payload = {
        "boiler_pressure_bar": 60.0,
        "turbine_inlet_temp_c": 480.0,
        "condenser_pressure_bar": 0.1,
    }
    resp = client.post("/api/v1/chemistry/rankine-cycle/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["net_power_mw"] > 0
    assert len(data["curve"]) == 8


def test_rankine_cycle_validation_error():
    resp = client.post(
        "/api/v1/chemistry/rankine-cycle/simulate",
        json={"boiler_pressure_bar": 1.0},
    )
    assert resp.status_code == 422
