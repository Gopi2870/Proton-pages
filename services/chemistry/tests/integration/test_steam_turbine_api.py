from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_steam_turbine_api():
    resp = client.post("/api/v1/chemistry/steam-turbine/simulate", json={"steam_mass_flow_kg_s": 20.0})
    assert resp.status_code == 200
    data = resp.json()
    assert "shaft_power_mw" in data
    assert "rankine_thermal_efficiency" in data
