"""
Integration Tests for Binary Distillation & McCabe-Thiele API Endpoints.
"""
from fastapi.testclient import TestClient

from services.chemistry.app.server import app

client = TestClient(app)


def test_distillation_presets_and_mccabe_thiele_api():
    comps = client.get("/api/v1/chemistry/distillation/components")
    assert comps.status_code == 200
    assert len(comps.json()) >= 12

    presets = client.get("/api/v1/chemistry/distillation/presets")
    assert presets.status_code == 200
    assert len(presets.json()) >= 5

    res = client.post(
        "/api/v1/chemistry/distillation/mccabe-thiele",
        json={
            "preset_id": "mix-hexane-heptane",
            "pressure_mmhg": 760.0,
            "z_feed": 0.5,
            "x_distillate": 0.95,
            "x_bottoms": 0.06,
            "q_feed": 1.0,
            "reflux_ratio": 2.6,
            "murphree_efficiency": 1.0,
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert len(body["vle_curve"]) == 21
    assert body["theoretical_stages"] >= 6

    bad = client.post(
        "/api/v1/chemistry/distillation/mccabe-thiele",
        json={"preset_id": "mix-benzene-toluene", "z_feed": 0.96, "x_distillate": 0.90},
    )
    assert bad.status_code == 422
