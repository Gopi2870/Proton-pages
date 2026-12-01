"""
Integration tests for Coupled Spectroscopy & DBE Endpoints.
"""
from starlette.testclient import TestClient
from services.chemistry.app.server import create_app

client = TestClient(create_app())


def test_coupled_spectroscopy_endpoints():
    list_res = client.get("/api/v1/chemistry/elucidation/unknowns")
    assert list_res.status_code == 200
    assert len(list_res.json()) >= 6

    det_res = client.get("/api/v1/chemistry/elucidation/unknowns/unk-bromo-acetophenone")
    assert det_res.status_code == 200
    body = det_res.json()
    assert body["dbe"] == 5
    assert "correct_structure" not in body
    assert len(body["nmr_spectrum_curve"]) == 241

    assert client.get("/api/v1/chemistry/elucidation/unknowns/unknown-id").status_code == 404

    ver_res = client.post(
        "/api/v1/chemistry/elucidation/verify",
        json={"unknown_id": "unk-bromo-acetophenone", "selected_structure": "4-Bromoacetophenone"},
    )
    assert ver_res.status_code == 200
    assert ver_res.json()["is_correct"] is True

    dbe_res = client.post(
        "/api/v1/chemistry/elucidation/dbe",
        json={"carbon": 8, "hydrogen": 7, "nitrogen": 0, "oxygen": 1, "halogen": 1},
    )
    assert dbe_res.status_code == 200
    assert dbe_res.json()["dbe"] == 5.0
