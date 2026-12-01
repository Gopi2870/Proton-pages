"""
Integration Tests for Organic Retrosynthesis & Protecting Group API Endpoints.
"""
from fastapi.testclient import TestClient

from services.chemistry.app.server import app

client = TestClient(app)


def test_retrosynthesis_catalog_and_target_endpoints():
    r_tx = client.get("/api/v1/chemistry/retrosynthesis/transforms")
    assert r_tx.status_code == 200
    assert len(r_tx.json()) >= 12

    r_pg = client.get("/api/v1/chemistry/retrosynthesis/protecting-groups")
    assert r_pg.status_code == 200
    assert len(r_pg.json()) >= 7

    r_targets = client.get("/api/v1/chemistry/retrosynthesis/targets", params={"search": "Lidocaine"})
    assert r_targets.status_code == 200
    assert len(r_targets.json()) == 1

    r_detail = client.get("/api/v1/chemistry/retrosynthesis/targets/target-lidocaine")
    assert r_detail.status_code == 200
    assert r_detail.json()["step_count"] == 2

    missing = client.get("/api/v1/chemistry/retrosynthesis/targets/missing-id")
    assert missing.status_code == 404


def test_retrosynthesis_pg_check_endpoint():
    res = client.post(
        "/api/v1/chemistry/retrosynthesis/protecting-groups/check",
        json={"protecting_group_id": "pg-fmoc", "planned_conditions": ["strong_base"]},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["compatible"] is False
    assert "strong_base" in body["failed_conditions"]

    bad_cond = client.post(
        "/api/v1/chemistry/retrosynthesis/protecting-groups/check",
        json={"protecting_group_id": "pg-tbs", "planned_conditions": ["unknown_cond"]},
    )
    assert bad_cond.status_code == 422
