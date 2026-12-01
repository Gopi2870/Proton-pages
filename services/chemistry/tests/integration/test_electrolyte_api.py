"""
Integration Tests for Electrolyte Thermodynamics API Endpoints.
"""
from fastapi.testclient import TestClient

from services.chemistry.app.server import app

client = TestClient(app)


def test_electrolyte_catalog_and_analyze_endpoint():
    ions = client.get("/api/v1/chemistry/electrolytes/ions")
    assert ions.status_code == 200
    assert len(ions.json()) >= 20

    salts = client.get("/api/v1/chemistry/electrolytes/salts")
    assert salts.status_code == 200
    assert len(salts.json()) >= 8

    res = client.post(
        "/api/v1/chemistry/electrolytes/analyze",
        json={
            "salts": [{"salt_id": "salt-mgso4", "molarity_m": 0.02}],
            "temperature_k": 310.15,
            "model": "extended_dh",
        },
    )
    assert res.status_code == 200
    data = res.json()
    # 2:2 electrolyte 0.02 M -> I = 0.5 * (0.02*4 + 0.02*4) = 0.08 M
    assert abs(data["ionic_strength_m"] - 0.08) < 1e-4

    missing = client.post(
        "/api/v1/chemistry/electrolytes/analyze",
        json={"salts": [{"salt_id": "bad-salt", "molarity_m": 0.05}]},
    )
    assert missing.status_code == 404
