from fastapi.testclient import TestClient

from app.server import create_app

client = TestClient(create_app())


def test_packed_bed_reactor_simulate_endpoint():
    payload = {
        "geometry": "sphere",
        "rate_constant_k": 0.15,
        "effective_diffusivity_de": 2.5e-6,
        "pellet_radius_m": 0.003,
        "bed_void_fraction": 0.42,
        "superficial_velocity_ms": 0.8,
        "fluid_density_kgm3": 1.18,
        "fluid_viscosity_pas": 1.85e-5,
        "bed_length_m": 2.5,
        "inlet_pressure_pa": 202650.0,
        "observed_rate_mol_m3_s": 1.2,
        "bulk_concentration_mol_m3": 40.0,
    }
    resp = client.post("/api/v1/chemistry/packed-bed-reactor/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["geometry"] == "sphere"
    assert 0 < data["effectiveness_factor"] <= 1.0
    assert data["ergun_dp_dl_pa_m"] > 0
    assert len(data["axial_profile"]) == 26
    assert len(data["effectiveness_curve"]) == 13


def test_packed_bed_reactor_validation_error():
    resp = client.post(
        "/api/v1/chemistry/packed-bed-reactor/simulate",
        json={"bed_void_fraction": 1.5},
    )
    assert resp.status_code == 422
