"""
Integration Tests for Enzyme Catalysis & Allosteric Kinetics API Endpoints.
"""
from fastapi.testclient import TestClient

from services.chemistry.app.server import app

client = TestClient(app)


def test_enzyme_kinetics_presets_and_simulation_api():
    presets = client.get("/api/v1/chemistry/enzymes/presets")
    assert presets.status_code == 200
    assert len(presets.json()) >= 6

    res = client.post(
        "/api/v1/chemistry/enzymes/simulate",
        json={
            "enzyme_id": "enz-atcase",
            "enzyme_conc_nm": 50.0,
            "max_substrate_mm": 40.0,
            "inhibitor_mode": "uncompetitive",
            "inhibitor_conc_mm": 0.08,
            "k_iu_mm": 0.08,
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert abs(body["vmax_apparent_um_s"] - 0.5 * body["vmax_true_um_s"]) < 1e-3
    assert body["lineweaver_slope"] is None
    assert len(body["progress_curve"]) == 25

    missing = client.post(
        "/api/v1/chemistry/enzymes/simulate",
        json={"enzyme_id": "invalid-enz"},
    )
    assert missing.status_code == 404
