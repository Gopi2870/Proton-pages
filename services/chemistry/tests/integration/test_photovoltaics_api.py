"""
Integration Tests for Semiconductor Photovoltaics API Endpoints.
"""
from fastapi.testclient import TestClient

from services.chemistry.app.server import app

client = TestClient(app)


def test_photovoltaics_api_endpoints():
    mats = client.get("/api/v1/chemistry/photovoltaics/materials")
    assert mats.status_code == 200
    assert len(mats.json()) >= 7

    res = client.post(
        "/api/v1/chemistry/photovoltaics/simulate",
        json={"material_id": "pv-mapbi3", "temperature_k": 298.15, "suns": 1.0},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["pce_pct"] > 20.0
    assert len(body["jv_curve"]) == 25
    assert len(body["sq_curve"]) == 25

    missing = client.post(
        "/api/v1/chemistry/photovoltaics/simulate",
        json={"material_id": "missing-mat"},
    )
    assert missing.status_code == 404
