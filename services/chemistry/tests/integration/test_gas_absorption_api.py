from fastapi.testclient import TestClient

from app.server import create_app

client = TestClient(create_app())


def test_gas_absorption_simulate_endpoint():
    payload = {
        "gas_flow_mol_s": 25.0,
        "liquid_flow_mol_s": 40.0,
        "henry_slope_m": 1.1,
        "inlet_gas_mole_frac": 0.05,
        "target_removal_pct": 95.0,
        "htu_og_m": 0.65,
    }
    resp = client.post("/api/v1/chemistry/gas-absorption/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["absorption_factor_a"] > 1.0
    assert data["packing_height_m"] > 1.0
    assert len(data["profile"]) == 11


def test_gas_absorption_validation_error():
    resp = client.post(
        "/api/v1/chemistry/gas-absorption/simulate",
        json={"target_removal_pct": 120.0},
    )
    assert resp.status_code == 422
