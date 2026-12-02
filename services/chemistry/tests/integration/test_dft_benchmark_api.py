"""
Integration Tests for DFT Functional & Basis Set Benchmark API.
"""
from fastapi.testclient import TestClient

from services.chemistry.app.server import create_app

client = TestClient(create_app())


def test_dft_benchmark_endpoints():
    r_func = client.get("/api/v1/chemistry/dft-benchmark/functionals")
    assert r_func.status_code == 200
    assert len(r_func.json()["functionals"]) >= 8

    r_basis = client.get("/api/v1/chemistry/dft-benchmark/basis-sets")
    assert r_basis.status_code == 200
    assert len(r_basis.json()["basis_sets"]) >= 6

    r_eval = client.post(
        "/api/v1/chemistry/dft-benchmark/evaluate",
        json={
            "functional_id": "m062x",
            "basis_set_id": "def2-tzvp",
            "target_property": "barriers",
            "heavy_atom_count": 16,
            "include_dispersion": True,
        },
    )
    assert r_eval.status_code == 200
    data = r_eval.json()
    assert data["predicted_mae_kcal"] > 0
    assert len(data["ladder_comparison"]) >= 8
