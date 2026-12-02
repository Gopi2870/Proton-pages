"""
Integration Tests for Latimer & Frost Diagram API Endpoints.
"""
from fastapi.testclient import TestClient

from services.chemistry.app.server import app

client = TestClient(app)


def test_latimer_frost_api_endpoints():
    series = client.get("/api/v1/chemistry/latimer-frost/series")
    assert series.status_code == 200
    assert len(series.json()) >= 8

    diag = client.get("/api/v1/chemistry/latimer-frost/series/latimer-mn-acid")
    assert diag.status_code == 200
    body = diag.json()
    assert body["thermodynamic_sink_formula"] == "Mn2+"
    assert "MnO4^2-" in body["disproportionation_prone"]

    pair = client.post(
        "/api/v1/chemistry/latimer-frost/pairwise",
        json={"series_id": "latimer-mn-acid", "oxidized_state": 7.0, "reduced_state": 2.0},
    )
    assert pair.status_code == 200
    assert abs(pair.json()["e0_volts"] - 1.508) < 0.005

    missing = client.get("/api/v1/chemistry/latimer-frost/series/does-not-exist")
    assert missing.status_code == 404
