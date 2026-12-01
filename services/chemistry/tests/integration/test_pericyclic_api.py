"""
Integration tests for Woodward-Hoffmann Pericyclic Selection FastAPI Endpoints.
"""
from starlette.testclient import TestClient
from services.chemistry.app.server import create_app

client = TestClient(create_app())


def test_pericyclic_endpoints():
    presets = client.get("/api/v1/chemistry/pericyclic/presets")
    assert presets.status_code == 200
    assert len(presets.json()) >= 6

    el_res = client.post(
        "/api/v1/chemistry/pericyclic/electrocyclization",
        json={"pi_electrons": 6, "activation_mode": "thermal", "substituent_config": "E,Z"},
    )
    assert el_res.status_code == 200
    assert "Disrotatory" in el_res.json()["allowed_rotation_mode"]

    odd_res = client.post(
        "/api/v1/chemistry/pericyclic/electrocyclization",
        json={"pi_electrons": 5, "activation_mode": "thermal"},
    )
    assert odd_res.status_code == 400

    cyc_res = client.post(
        "/api/v1/chemistry/pericyclic/cycloaddition",
        json={"component_a_electrons": 4, "component_b_electrons": 2, "activation_mode": "thermal"},
    )
    assert cyc_res.status_code == 200
    assert cyc_res.json()["is_symmetry_allowed"] is True

    sig_res = client.post(
        "/api/v1/chemistry/pericyclic/sigmatropic",
        json={"order_i": 1, "order_j": 5, "activation_mode": "thermal", "is_hydrogen_shift": True},
    )
    assert sig_res.status_code == 200
    assert sig_res.json()["is_thermally_allowed_suprafacial"] is True
