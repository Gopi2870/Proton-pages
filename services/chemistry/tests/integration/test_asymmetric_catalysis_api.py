"""
Integration Tests for Asymmetric Catalysis & Chiral HPLC API Endpoints.
"""
from fastapi.testclient import TestClient

from services.chemistry.app.server import app

client = TestClient(app)


def test_asymmetric_catalysis_endpoints():
    cats = client.get("/api/v1/chemistry/asymmetric-catalysis/catalysts")
    assert cats.status_code == 200
    assert len(cats.json()) >= 6

    res = client.post(
        "/api/v1/chemistry/asymmetric-catalysis/analyze",
        json={
            "catalyst_id": "cat-cbs-borane",
            "temperature_k": 273.15,
            "catalyst_ee_pct": 100.0,
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["enantiomeric_excess_pct"] > 95.0
    assert len(body["hplc_chromatogram"]) == 91
    assert len(body["nle_curve"]) == 11

    missing = client.post(
        "/api/v1/chemistry/asymmetric-catalysis/analyze",
        json={"catalyst_id": "nonexistent"},
    )
    assert missing.status_code == 404
