"""
Integration Tests for Green Chemistry & CHEM21 Solvent Selection API Endpoints.
"""
from fastapi.testclient import TestClient

from services.chemistry.app.server import app

client = TestClient(app)


def test_green_chemistry_endpoints():
    solvs = client.get("/api/v1/chemistry/green-chemistry/solvents", params={"tier": "Hazardous"})
    assert solvs.status_code == 200
    assert len(solvs.json()) >= 4

    benches = client.get("/api/v1/chemistry/green-chemistry/benchmarks")
    assert benches.status_code == 200
    assert len(benches.json()) >= 3

    res = client.post(
        "/api/v1/chemistry/green-chemistry/evaluate",
        json={
            "product_mass_kg": 1.0,
            "reactants_mass_kg": 1.29,
            "stoich_reactants_mw_sum": 266.3,
            "product_mw": 206.28,
            "solvent_id": "solv-ethanol",
            "solvent_mass_kg": 3.2,
            "solvent_recovery_fraction": 0.88,
            "aqueous_waste_kg": 0.6,
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["e_factor_net"] < 2.0
    assert abs(body["process_mass_intensity_pmi"] - (body["e_factor_net"] + 1.0)) < 0.02

    missing = client.post(
        "/api/v1/chemistry/green-chemistry/evaluate",
        json={"solvent_id": "bad-solvent"},
    )
    assert missing.status_code == 404
