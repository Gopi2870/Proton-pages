"""
Integration Tests for Heat Exchanger LMTD/NTU API.
"""
from fastapi.testclient import TestClient

from services.chemistry.app.server import create_app

client = TestClient(create_app())


def test_heat_exchanger_design_endpoint():
    r_des = client.post(
        "/api/v1/chemistry/heat-exchanger/design",
        json={
            "flow_arrangement": "counterflow",
            "t_hot_in_k": 420.0,
            "t_cold_in_k": 295.0,
            "c_hot_w_k": 2500.0,
            "c_cold_w_k": 3200.0,
            "u_w_m2k": 450.0,
            "area_m2": 8.5,
        },
    )
    assert r_des.status_code == 200
    data = r_des.json()
    assert data["q_duty_kw"] > 0
    assert 0.0 < data["effectiveness"] < 1.0
