"""
Integration tests for Solid-State Band Structure FastAPI Endpoints.
"""
from starlette.testclient import TestClient
from services.chemistry.app.server import create_app

client = TestClient(create_app())


def test_solid_state_endpoints():
    mats_res = client.get("/api/v1/chemistry/solid-state/materials")
    assert mats_res.status_code == 200
    assert len(mats_res.json()) >= 10

    sim_res = client.post(
        "/api/v1/chemistry/solid-state/band-simulate",
        json={
            "material_id": "gan",
            "temperature_k": 300.0,
            "doping_type": "n_type",
            "dopant_concentration_cm3": 1e17,
        },
    )
    assert sim_res.status_code == 200
    data = sim_res.json()
    assert data["bandgap_at_t_ev"] > 3.2
    assert len(data["dispersion_curve"]) == 41

    bad = client.post(
        "/api/v1/chemistry/solid-state/band-simulate",
        json={"material_id": "nonexistent"},
    )
    assert bad.status_code == 404
