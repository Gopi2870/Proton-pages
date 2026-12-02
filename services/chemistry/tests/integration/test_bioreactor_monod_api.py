from fastapi.testclient import TestClient

from app.server import create_app

client = TestClient(create_app())


def test_bioreactor_monod_simulate_endpoint():
    payload = {
        "mu_max_h_inv": 0.45,
        "ks_g_l": 0.15,
        "yield_yxs": 0.48,
        "feed_substrate_s0_g_l": 20.0,
        "dilution_rate_h_inv": 0.25,
    }
    resp = client.post("/api/v1/chemistry/bioreactor-monod/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["washout"] is False
    assert data["steady_biomass_g_l"] > 5.0
    assert len(data["curve"]) == 14


def test_bioreactor_monod_validation_error():
    resp = client.post(
        "/api/v1/chemistry/bioreactor-monod/simulate",
        json={"yield_yxs": 2.0},
    )
    assert resp.status_code == 422
