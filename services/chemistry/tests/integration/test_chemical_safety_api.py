"""
Integration tests for Chemical Hazard & Compatibility Matrix FastAPI Endpoints.
"""
from starlette.testclient import TestClient
from services.chemistry.app.server import create_app

client = TestClient(create_app())


def test_list_and_filter_safety_reagents():
    res = client.get("/api/v1/chemistry/safety/reagents")
    assert res.status_code == 200
    reagents = res.json()
    assert len(reagents) >= 24

    search_res = client.get("/api/v1/chemistry/safety/reagents?search=Cyanide")
    assert search_res.status_code == 200
    assert len(search_res.json()) == 1
    assert search_res.json()[0]["id"] == "nacn-solid"

    group_res = client.get("/api/v1/chemistry/safety/reagents?compatibility_group=water_reactive&min_nfpa_health=3")
    assert group_res.status_code == 200
    assert {r["id"] for r in group_res.json()} >= {"na-metal", "lialh4-solid"}


def test_get_single_reagent_and_compatibility_audit_endpoint():
    detail = client.get("/api/v1/chemistry/safety/reagents/hno3-conc")
    assert detail.status_code == 200
    assert detail.json()["nfpa"]["special"] == "OX"

    missing = client.get("/api/v1/chemistry/safety/reagents/missing-chem")
    assert missing.status_code == 404

    audit_res = client.post(
        "/api/v1/chemistry/safety/compatibility-audit",
        json={
            "reagent_ids": ["hno3-conc", "ethanol-abs"],
            "ambient_temp_c": 22.0,
            "scale_ml": 100.0,
        },
    )
    assert audit_res.status_code == 200
    body = audit_res.json()
    assert body["overall_risk_level"] == "CRITICAL"
    assert body["safe_to_mix_on_bench"] is False
    assert len(body["storage_segregation"]) == 2
    assert len(body["warnings"]) >= 1

    unknown_audit = client.post(
        "/api/v1/chemistry/safety/compatibility-audit",
        json={"reagent_ids": ["fake-chemical"], "ambient_temp_c": 22.0, "scale_ml": 50.0},
    )
    assert unknown_audit.status_code == 404
