from fastapi.testclient import TestClient

from app.server import create_app

client = TestClient(create_app())


def test_liquid_extraction_simulate_endpoint():
    payload = {
        "feed_flow_kg_s": 2.0,
        "solvent_flow_kg_s": 1.5,
        "distribution_coeff_m": 2.2,
        "feed_solute_mass_frac": 0.12,
        "solvent_inlet_mass_frac": 0.0,
        "num_stages": 6,
    }
    resp = client.post("/api/v1/chemistry/liquid-extraction/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["extraction_factor_e"] == 1.65
    assert data["solute_recovery_pct"] > 95.0
    assert len(data["stage_profile"]) == 6


def test_liquid_extraction_validation_error():
    resp = client.post(
        "/api/v1/chemistry/liquid-extraction/simulate",
        json={"num_stages": 0},
    )
    assert resp.status_code == 422
