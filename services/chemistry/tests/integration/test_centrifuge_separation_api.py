from fastapi.testclient import TestClient

from app.server import create_app

client = TestClient(create_app())


def test_centrifuge_separation_simulate_endpoint():
    payload = {"speed_rpm": 12000.0, "feed_flow_l_min": 15.0}
    resp = client.post("/api/v1/chemistry/centrifuge-separation/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["sigma_factor_m2"] > 100.0
    assert len(data["curve"]) == 10


def test_centrifuge_separation_validation_error():
    resp = client.post(
        "/api/v1/chemistry/centrifuge-separation/simulate",
        json={"speed_rpm": -100.0},
    )
    assert resp.status_code == 422
