"""
Integration Tests for Chemical Reactor Engineering API Endpoints.
"""
from fastapi.testclient import TestClient

from services.chemistry.app.server import app

client = TestClient(app)


def test_reactor_presets_and_design_endpoints():
    presets = client.get("/api/v1/chemistry/reactors/presets")
    assert presets.status_code == 200
    assert len(presets.json()) >= 5

    res = client.post(
        "/api/v1/chemistry/reactors/design",
        json={
            "preset_id": "rx-etoac-saponification",
            "temperature_k": 318.15,
            "ca0_mol_l": 1.2,
            "volumetric_flow_l_s": 0.25,
            "target_conversion": 0.85,
            "cstr_tanks_in_series": 4,
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["cstr_single_volume_l"] > data["cstr_series_total_volume_l"] > data["pfr_volume_l"]
    assert len(data["levenspiel_curve"]) == 21

    missing = client.post(
        "/api/v1/chemistry/reactors/design",
        json={"preset_id": "invalid-rx"},
    )
    assert missing.status_code == 404
