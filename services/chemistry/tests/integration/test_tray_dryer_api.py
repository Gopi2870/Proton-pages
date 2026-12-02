from fastapi.testclient import TestClient

from app.server import create_app

client = TestClient(create_app())


def test_tray_dryer_simulate_endpoint():
    payload = {
        "dry_solid_mass_kg": 50.0,
        "drying_area_m2": 4.0,
        "initial_moisture_x0": 0.35,
        "final_moisture_xf": 0.04,
    }
    resp = client.post("/api/v1/chemistry/tray-dryer/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["total_drying_time_h"] > 0
    assert len(data["curve"]) == 13


def test_tray_dryer_validation_error():
    resp = client.post(
        "/api/v1/chemistry/tray-dryer/simulate",
        json={"drying_area_m2": -1.0},
    )
    assert resp.status_code == 422
