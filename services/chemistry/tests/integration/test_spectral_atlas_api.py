"""
Integration Tests for Multi-Technique Spectral Atlas API Endpoints.
"""
from fastapi.testclient import TestClient

from services.chemistry.app.server import app

client = TestClient(app)


def test_spectral_atlas_api_endpoints():
    motifs = client.get("/api/v1/chemistry/spectral-atlas/motifs", params={"search": "Benzene"})
    assert motifs.status_code == 200
    assert motifs.json()[0]["id"] == "spec-aromatic-ring"

    diag = client.post(
        "/api/v1/chemistry/spectral-atlas/diagnose",
        json={
            "observed_ir_cm1": 1738.0,
            "observed_1h_ppm": 4.12,
            "observed_13c_ppm": 171.2,
            "observed_ms_ion": 43,
        },
    )
    assert diag.status_code == 200
    body = diag.json()
    assert body["matches"][0]["motif"]["id"] == "spec-ester-co2r"
    assert body["matches"][0]["confidence_score"] == 100.0

    empty = client.post("/api/v1/chemistry/spectral-atlas/diagnose", json={})
    assert empty.status_code == 422
