"""
Integration Tests for Complexometric EDTA Chelometry API Endpoints.
"""
from fastapi.testclient import TestClient

from services.chemistry.app.server import app

client = TestClient(app)


def test_edta_chelometry_api_endpoints():
    metals = client.get("/api/v1/chemistry/chelometry/metals")
    assert metals.status_code == 200
    assert len(metals.json()) >= 14

    res = client.post(
        "/api/v1/chemistry/chelometry/simulate",
        json={
            "metal_id": "edta-zn2",
            "ph": 10.0,
            "metal_conc_m": 0.02,
            "analyte_volume_ml": 25.0,
            "edta_titrant_m": 0.01,
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert abs(body["equivalence_volume_ml"] - 50.0) < 1e-3
    assert body["quantitative_endpoint_feasible"] is True
    assert len(body["titration_curve"]) >= 12

    missing = client.post(
        "/api/v1/chemistry/chelometry/simulate",
        json={"metal_id": "bad-ion"},
    )
    assert missing.status_code == 404
