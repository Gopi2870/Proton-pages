"""
Integration Tests for Polyprotic Acid-Base Speciation API Endpoints.
"""
from fastapi.testclient import TestClient

from services.chemistry.app.server import app

client = TestClient(app)


def test_polyprotic_speciation_api():
    systems = client.get("/api/v1/chemistry/polyprotic/systems")
    assert systems.status_code == 200
    assert len(systems.json()) >= 8

    res = client.post(
        "/api/v1/chemistry/polyprotic/analyze",
        json={"system_id": "poly-glycine", "total_conc_m": 0.1, "target_ph": 5.97},
    )
    assert res.status_code == 200
    body = res.json()
    assert abs(body["isoelectric_point_pi"] - 5.97) < 0.05
    assert len(body["curve"]) == 29

    missing = client.post(
        "/api/v1/chemistry/polyprotic/analyze",
        json={"system_id": "invalid"},
    )
    assert missing.status_code == 404
