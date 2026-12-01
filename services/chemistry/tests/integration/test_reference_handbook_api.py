"""
Integration Tests for Chemistry Reference Handbook API Endpoints.
"""
from fastapi.testclient import TestClient

from services.chemistry.app.server import app

client = TestClient(app)


def test_handbook_tables_endpoints():
    r_pka = client.get("/api/v1/chemistry/handbook/pka", params={"search": "Buffer"})
    assert r_pka.status_code == 200
    pka_rows = r_pka.json()
    assert len(pka_rows) >= 4

    r_redox = client.get("/api/v1/chemistry/handbook/redox")
    assert r_redox.status_code == 200
    assert len(r_redox.json()) >= 20

    r_thermo = client.get("/api/v1/chemistry/handbook/thermochem", params={"search": "CO2"})
    assert r_thermo.status_code == 200
    assert r_thermo.json()[0]["formula"] == "CO2(g)"

    r_solv = client.get("/api/v1/chemistry/handbook/solvents")
    assert r_solv.status_code == 200
    assert len(r_solv.json()) >= 10


def test_handbook_redox_pair_endpoint_and_404():
    res = client.post(
        "/api/v1/chemistry/handbook/redox-pair",
        json={"cathode_id": "redox-ag", "anode_id": "redox-cu2-cu", "temperature_k": 298.15},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["balanced_electrons_n"] == 2
    assert abs(data["e0_cell_volts"] - 0.46) < 1e-6
    assert data["spontaneous"] is True

    missing = client.post(
        "/api/v1/chemistry/handbook/redox-pair",
        json={"cathode_id": "invalid-cathode", "anode_id": "redox-zn2"},
    )
    assert missing.status_code == 404
