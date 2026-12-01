"""
Integration tests for Bioinorganic Metalloenzyme & Enzyme Kinetics Endpoints.
"""
from starlette.testclient import TestClient
from services.chemistry.app.server import create_app

client = TestClient(create_app())


def test_bioinorganic_endpoints():
    list_res = client.get("/api/v1/chemistry/bioinorganic/metalloenzymes")
    assert list_res.status_code == 200
    assert len(list_res.json()) >= 7

    o2_res = client.post(
        "/api/v1/chemistry/bioinorganic/oxygen-binding",
        json={"carrier": "hemoglobin", "blood_ph": 7.2, "temperature_c": 38.0, "bpg_mm": 5.0},
    )
    assert o2_res.status_code == 200
    assert o2_res.json()["hill_coefficient_n"] == 2.8
    assert len(o2_res.json()["curve"]) == 31

    enz_res = client.post(
        "/api/v1/chemistry/bioinorganic/enzyme-kinetics",
        json={
            "vmax_um_min": 100.0,
            "km_mm": 2.0,
            "inhibition_mode": "uncompetitive",
            "inhibitor_conc_mm": 2.0,
            "ki_mm": 2.0,
            "max_substrate_mm": 20.0,
        },
    )
    assert enz_res.status_code == 200
    assert enz_res.json()["apparent_vmax_um_min"] == 50.0
    assert enz_res.json()["apparent_km_mm"] == 1.0
