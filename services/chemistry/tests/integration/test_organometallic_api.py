"""
Integration tests for Organometallic 18e Counting & Catalytic Cycle API Endpoints.
"""
from starlette.testclient import TestClient
from services.chemistry.app.server import create_app

client = TestClient(create_app())


def test_organometallic_endpoints_flow():
    lig_res = client.get("/api/v1/chemistry/organometallic/ligands")
    assert lig_res.status_code == 200
    assert len(lig_res.json()) >= 14

    count_res = client.post(
        "/api/v1/chemistry/organometallic/electron-count",
        json={"metal_symbol": "Rh", "net_complex_charge": 0, "ligand_ids": ["cl", "pph3", "pph3", "pph3"]},
    )
    assert count_res.status_code == 200
    c_body = count_res.json()
    assert c_body["total_valence_electrons"] == 16
    assert c_body["neutral_method_total"] == c_body["ionic_method_total"]
    assert "Square Planar" in c_body["predicted_geometry"]

    cycle_res = client.post(
        "/api/v1/chemistry/organometallic/catalytic-cycle",
        json={
            "reaction_type": "wilkinson_hydrogenation",
            "ligand_id": "pph3",
            "substrate_class": "unactivated_alkene",
            "temperature_c": 25.0,
            "catalyst_loading_mol_pct": 1.0,
            "reaction_time_hours": 6.0,
        },
    )
    assert cycle_res.status_code == 200
    cy = cycle_res.json()
    assert len(cy["steps"]) == 3
    assert cy["turnover_number_ton"] > 0

    bad_metal = client.post(
        "/api/v1/chemistry/organometallic/electron-count",
        json={"metal_symbol": "Xx", "net_complex_charge": 0, "ligand_ids": ["co"]},
    )
    assert bad_metal.status_code == 404
