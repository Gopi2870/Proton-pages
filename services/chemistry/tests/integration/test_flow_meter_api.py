from fastapi.testclient import TestClient

from app.server import create_app

client = TestClient(create_app())


def test_flow_meter_simulate_endpoint():
    payload = {
        "meter_type": "orifice",
        "pipe_diameter_m": 0.15,
        "throat_diameter_m": 0.075,
        "pressure_drop_pa": 25000.0,
    }
    resp = client.post("/api/v1/chemistry/flow-meter/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["beta_ratio"] == 0.5
    assert data["volumetric_flow_l_s"] > 0
    assert len(data["curve"]) == 10


def test_flow_meter_validation_error():
    resp = client.post(
        "/api/v1/chemistry/flow-meter/simulate",
        json={"pressure_drop_pa": -100.0},
    )
    assert resp.status_code == 422
