"""
Integration Tests for X-Ray Powder Diffraction API.
"""
from fastapi.testclient import TestClient

from services.chemistry.app.server import create_app

client = TestClient(create_app())


def test_xrd_endpoints():
    r_list = client.get("/api/v1/chemistry/xrd/crystals")
    assert r_list.status_code == 200
    assert len(r_list.json()["crystals"]) >= 6

    r_sim = client.post(
        "/api/v1/chemistry/xrd/simulate",
        json={"crystal_id": "nacl-rocksalt", "wavelength_angstrom": 1.5406, "crystallite_size_nm": 50.0},
    )
    assert r_sim.status_code == 200
    data = r_sim.json()
    assert len(data["peaks"]) >= 4
