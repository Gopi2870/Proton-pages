from fastapi.testclient import TestClient

from app.server import create_app

client = TestClient(create_app())


def test_combustion_flame_simulate_endpoint():
    payload = {"fuel": "methane", "equivalence_ratio_phi": 0.9, "heat_loss_pct": 5.0}
    resp = client.post("/api/v1/chemistry/combustion-flame/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["adiabatic_flame_temp_c"] > 1500.0
    assert len(data["curve"]) == 8


def test_combustion_flame_validation_error():
    resp = client.post(
        "/api/v1/chemistry/combustion-flame/simulate",
        json={"equivalence_ratio_phi": 5.0},
    )
    assert resp.status_code == 422
