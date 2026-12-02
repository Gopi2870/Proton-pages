from fastapi.testclient import TestClient

from app.server import create_app

client = TestClient(create_app())


def test_rotary_filtration_simulate_endpoint():
    payload = {
        "pressure_drop_pa": 65000.0,
        "slurry_conc_kg_m3": 45.0,
        "drum_area_m2": 12.0,
        "drum_speed_rpm": 0.5,
    }
    resp = client.post("/api/v1/chemistry/rotary-filtration/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["cycle_time_s"] == 120.0
    assert data["filtrate_rate_m3_h"] > 0
    assert len(data["curve"]) == 12


def test_rotary_filtration_validation_error():
    resp = client.post(
        "/api/v1/chemistry/rotary-filtration/simulate",
        json={"submergence_fraction": 0.95},
    )
    assert resp.status_code == 422
