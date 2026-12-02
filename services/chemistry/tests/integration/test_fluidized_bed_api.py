from fastapi.testclient import TestClient

from app.server import create_app

client = TestClient(create_app())


def test_fluidized_bed_simulate_endpoint():
    payload = {
        "particle_diameter_m": 0.0004,
        "particle_density_kgm3": 2500.0,
        "gas_density_kgm3": 1.2,
        "gas_viscosity_pas": 1.8e-5,
        "void_fraction_mf": 0.45,
        "static_bed_height_m": 0.8,
        "superficial_velocity_ms": 0.35,
    }
    resp = client.post("/api/v1/chemistry/fluidized-bed/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["u_mf_ms"] > 0
    assert data["u_terminal_ms"] > data["u_mf_ms"]
    assert len(data["curve"]) == 15


def test_fluidized_bed_validation_error():
    resp = client.post(
        "/api/v1/chemistry/fluidized-bed/simulate",
        json={"void_fraction_mf": 1.2},
    )
    assert resp.status_code == 422
