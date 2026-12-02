"""
Integration Tests for Adsorption Isotherms API.
"""
from fastapi.testclient import TestClient

from services.chemistry.app.server import create_app

client = TestClient(create_app())


def test_adsorption_simulate_endpoint():
    r_sim = client.post(
        "/api/v1/chemistry/adsorption/simulate",
        json={"model": "bet", "v_mono_cm3_g": 45.0, "c_bet": 85.0},
    )
    assert r_sim.status_code == 200
    data = r_sim.json()
    assert data["bet_surface_area_m2_g"] > 190.0
    assert len(data["points"]) == 15
