from fastapi.testclient import TestClient

from app.server import create_app

client = TestClient(create_app())


def test_process_control_simulate_endpoint():
    payload = {
        "tuning_rule": "imc",
        "process_gain_kp": 1.5,
        "time_constant_tau_s": 30.0,
        "dead_time_theta_s": 6.0,
        "setpoint_step": 10.0,
    }
    resp = client.post("/api/v1/chemistry/process-control/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["tuning_rule"] == "imc"
    assert data["kc"] > 0
    assert len(data["trajectory"]) >= 20


def test_process_control_validation_error():
    resp = client.post(
        "/api/v1/chemistry/process-control/simulate",
        json={"process_gain_kp": -1.0},
    )
    assert resp.status_code == 422
