"""
Integration Tests for Electrochemical Impedance Spectroscopy (EIS) API.
"""
from fastapi.testclient import TestClient

from services.chemistry.app.server import create_app

client = TestClient(create_app())


def test_eis_simulate_endpoint():
    r_sim = client.post(
        "/api/v1/chemistry/eis/simulate",
        json={
            "rs_ohm": 12.0,
            "rct_ohm": 150.0,
            "cdl_uf": 25.0,
            "warburg_sigma": 18.0,
            "freq_min_hz": 0.05,
            "freq_max_hz": 100000.0,
        },
    )
    assert r_sim.status_code == 200
    data = r_sim.json()
    assert data["semicircle_peak_neg_z_imag_ohm"] == 75.0
    assert len(data["points"]) == 25
