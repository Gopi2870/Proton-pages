from fastapi.testclient import TestClient

from app.server import create_app

client = TestClient(create_app())


def test_evaporator_design_simulate_endpoint():
    payload = {
        "feed_flow_kg_h": 10000.0,
        "feed_solids_frac": 0.10,
        "product_solids_frac": 0.50,
        "num_effects": 3,
    }
    resp = client.post("/api/v1/chemistry/evaporator-design/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["total_evaporation_kg_h"] == 8000.0
    assert len(data["effects"]) == 3


def test_evaporator_design_validation_error():
    resp = client.post(
        "/api/v1/chemistry/evaporator-design/simulate",
        json={"num_effects": 10},
    )
    assert resp.status_code == 422
