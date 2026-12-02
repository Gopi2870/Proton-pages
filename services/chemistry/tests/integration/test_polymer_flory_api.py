"""
Integration Tests for Polymer Flory-Huggins Thermodynamics API.
"""
from fastapi.testclient import TestClient

from services.chemistry.app.server import create_app

client = TestClient(create_app())


def test_polymer_flory_endpoints():
    r_sys = client.get("/api/v1/chemistry/polymer-flory/systems")
    assert r_sys.status_code == 200
    assert len(r_sys.json()["systems"]) >= 5

    r_ana = client.post(
        "/api/v1/chemistry/polymer-flory/analyze",
        json={
            "system_id": "ps-toluene",
            "degree_of_polymerization": 1500,
            "volume_fraction_polymer": 0.2,
            "temperature_k": 298.15,
            "schultz_z": 4.0,
        },
    )
    assert r_ana.status_code == 200
    data = r_ana.json()
    assert data["miscible"] is True
    assert data["pdi"] == 1.25
