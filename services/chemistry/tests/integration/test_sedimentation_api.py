from fastapi.testclient import TestClient

from app.server import create_app

client = TestClient(create_app())


def test_sedimentation_simulate_endpoint():
    payload = {
        "feed_flow_m3_h": 120.0,
        "feed_conc_kg_m3": 40.0,
        "underflow_conc_kg_m3": 280.0,
    }
    resp = client.post("/api/v1/chemistry/sedimentation/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["required_thickener_area_m2"] > 0
    assert len(data["curve"]) == 12


def test_sedimentation_validation_error():
    resp = client.post(
        "/api/v1/chemistry/sedimentation/simulate",
        json={"feed_flow_m3_h": -5.0},
    )
    assert resp.status_code == 422
