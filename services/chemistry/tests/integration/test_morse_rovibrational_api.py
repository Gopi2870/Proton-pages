"""
Integration Tests for Morse Rovibrational Spectroscopy API Endpoints.
"""
from fastapi.testclient import TestClient

from services.chemistry.app.server import app

client = TestClient(app)


def test_rovibrational_endpoints():
    mols = client.get("/api/v1/chemistry/rovibrational/molecules")
    assert mols.status_code == 200
    assert len(mols.json()) >= 8

    res = client.post(
        "/api/v1/chemistry/rovibrational/simulate",
        json={"molecule_id": "mol-co-12-16", "temperature_k": 500.0, "v_upper": 2, "j_max": 12},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["overtone_transition_cm1"] > 4200.0
    assert body["j_most_populated"] >= 6
    assert len(body["rovibrational_lines"]) == 25

    missing = client.post(
        "/api/v1/chemistry/rovibrational/simulate",
        json={"molecule_id": "missing-mol"},
    )
    assert missing.status_code == 404
