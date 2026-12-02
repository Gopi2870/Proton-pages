from fastapi.testclient import TestClient

from app.server import create_app

client = TestClient(create_app())


def test_cyclone_separator_simulate_endpoint():
    payload = {
        "cyclone_diameter_m": 0.6,
        "inlet_velocity_ms": 18.0,
        "particle_density_kgm3": 2400.0,
        "target_particle_um": 10.0,
    }
    resp = client.post("/api/v1/chemistry/cyclone-separator/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["cut_diameter_um"] > 0
    assert data["target_efficiency_pct"] > 50.0
    assert len(data["grade_curve"]) == 12


def test_cyclone_separator_validation_error():
    resp = client.post(
        "/api/v1/chemistry/cyclone-separator/simulate",
        json={"inlet_velocity_ms": -5.0},
    )
    assert resp.status_code == 422
