from fastapi.testclient import TestClient

from app.server import create_app

client = TestClient(create_app())


def test_gas_compressor_simulate_endpoint():
    payload = {
        "suction_pressure_bar": 1.0,
        "discharge_pressure_bar": 12.0,
        "num_stages": 2,
    }
    resp = client.post("/api/v1/chemistry/gas-compressor/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["multistage_power_kw"] < data["single_stage_power_kw"]
    assert len(data["stages"]) == 2


def test_gas_compressor_validation_error():
    resp = client.post(
        "/api/v1/chemistry/gas-compressor/simulate",
        json={"isentropic_efficiency": 1.5},
    )
    assert resp.status_code == 422
