from fastapi.testclient import TestClient

from app.server import create_app

client = TestClient(create_app())


def test_flash_drum_simulate_endpoint():
    payload = {
        "feed_flow_mol_s": 100.0,
        "components": [
            {"name": "Propane", "z_feed": 0.30, "k_value": 3.2},
            {"name": "n-Butane", "z_feed": 0.45, "k_value": 1.15},
            {"name": "n-Pentane", "z_feed": 0.25, "k_value": 0.42},
        ],
    }
    resp = client.post("/api/v1/chemistry/flash-drum/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["phase_state"] == "Two-Phase VLE"
    assert 0.0 < data["vapor_fraction_v_f"] < 1.0
    assert len(data["components"]) == 3


def test_flash_drum_validation_error():
    resp = client.post(
        "/api/v1/chemistry/flash-drum/simulate",
        json={"feed_flow_mol_s": -10.0},
    )
    assert resp.status_code == 422
