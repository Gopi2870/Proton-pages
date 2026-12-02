"""
Integration Tests for Chemical Process Safety & Toxicology API.
"""
from fastapi.testclient import TestClient

from services.chemistry.app.server import create_app

client = TestClient(create_app())


def test_toxicology_endpoints():
    r_sub = client.get("/api/v1/chemistry/toxicology/substances")
    assert r_sub.status_code == 200
    assert len(r_sub.json()["substances"]) >= 8

    r_ass = client.post(
        "/api/v1/chemistry/toxicology/assess",
        json={
            "substance_id": "acetone",
            "measured_concentration_ppm": 50.0,
            "exposure_hours": 8.0,
        },
    )
    assert r_ass.status_code == 200
    data = r_ass.json()
    assert data["tlv_ratio"] == 0.2
    assert "LOW" in data["risk_classification"]
