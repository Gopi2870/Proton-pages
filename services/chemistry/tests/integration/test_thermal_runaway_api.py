from fastapi.testclient import TestClient

from app.server import create_app

client = TestClient(create_app())


def test_thermal_runaway_simulate_endpoint():
    payload = {"coolant_temp_c": 80.0, "activation_energy_kj_mol": 85.0}
    resp = client.post("/api/v1/chemistry/thermal-runaway/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["semenov_number_psi"] > 0
    assert len(data["curve"]) == 11


def test_thermal_runaway_validation_error():
    resp = client.post(
        "/api/v1/chemistry/thermal-runaway/simulate",
        json={"ua_w_k": 5.0},
    )
    assert resp.status_code == 422
