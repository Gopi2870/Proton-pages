from fastapi.testclient import TestClient

from app.server import create_app

client = TestClient(create_app())


def test_pipe_flow_simulate_endpoint():
    payload = {
        "pipe_diameter_m": 0.1,
        "pipe_length_m": 150.0,
        "volumetric_flow_m3_s": 0.02,
    }
    resp = client.post("/api/v1/chemistry/pipe-flow/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert "Turbulent" in data["flow_regime"]
    assert data["head_loss_m"] > 0
    assert len(data["curve"]) == 10


def test_pipe_flow_validation_error():
    resp = client.post(
        "/api/v1/chemistry/pipe-flow/simulate",
        json={"pump_efficiency": 1.5},
    )
    assert resp.status_code == 422
