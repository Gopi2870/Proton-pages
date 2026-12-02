from fastapi.testclient import TestClient

from app.server import create_app

client = TestClient(create_app())


def test_membrane_separation_simulate_endpoint():
    payload = {
        "mode": "gas_permeation",
        "feed_pressure_bar": 15.0,
        "permeate_pressure_bar": 1.0,
        "feed_mole_fraction_a": 0.21,
        "permeance_a_gpu": 120.0,
        "permeance_b_gpu": 20.0,
        "stage_cut_theta": 0.35,
    }
    resp = client.post("/api/v1/chemistry/membrane-separation/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["selectivity_alpha"] == 6.0
    assert data["permeate_purity_a"] > 0.21
    assert len(data["curve"]) == 9


def test_membrane_separation_validation_error():
    resp = client.post(
        "/api/v1/chemistry/membrane-separation/simulate",
        json={"stage_cut_theta": 1.5},
    )
    assert resp.status_code == 422
