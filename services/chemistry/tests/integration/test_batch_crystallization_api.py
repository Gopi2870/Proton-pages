from fastapi.testclient import TestClient

from app.server import create_app

client = TestClient(create_app())


def test_batch_crystallization_simulate_endpoint():
    payload = {
        "cooling_profile": "cubic",
        "initial_temp_c": 70.0,
        "final_temp_c": 15.0,
        "batch_time_min": 120.0,
        "initial_conc_kg_m3": 320.0,
    }
    resp = client.post("/api/v1/chemistry/batch-crystallization/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["cooling_profile"] == "cubic"
    assert data["crystal_yield_pct"] > 0
    assert data["mean_crystal_size_um"] > 0
    assert len(data["trajectory"]) >= 20


def test_batch_crystallization_validation_error():
    resp = client.post(
        "/api/v1/chemistry/batch-crystallization/simulate",
        json={"batch_time_min": -5},
    )
    assert resp.status_code == 422
