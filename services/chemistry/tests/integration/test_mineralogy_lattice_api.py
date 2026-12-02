"""
Integration Tests for Mineralogy Atlas & Kapustinskii Lattice API Endpoints.
"""
from fastapi.testclient import TestClient

from services.chemistry.app.server import app

client = TestClient(app)


def test_mineralogy_lattice_endpoints():
    minerals = client.get("/api/v1/chemistry/mineralogy/minerals", params={"search": "Fluorite"})
    assert minerals.status_code == 200
    assert minerals.json()[0]["formula"] == "CaF2"

    ions = client.get("/api/v1/chemistry/mineralogy/ions")
    assert ions.status_code == 200
    assert len(ions.json()) >= 14

    res = client.post(
        "/api/v1/chemistry/mineralogy/kapustinskii",
        json={"cation_id": "sh-cs", "anion_id": "sh-cl"},
    )
    assert res.status_code == 200
    data = res.json()
    assert "Cubic" in data["predicted_geometry"]
    assert data["kapustinskii_u_kj_mol"] < -600.0

    bad = client.post(
        "/api/v1/chemistry/mineralogy/kapustinskii",
        json={"cation_id": "missing", "anion_id": "sh-cl"},
    )
    assert bad.status_code == 404
