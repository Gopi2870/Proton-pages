from services.chemistry.app.models.control_valve import ControlValveRequest
from services.chemistry.app.services.control_valve_service import ControlValveService


def test_control_valve_cv():
    res = ControlValveService.simulate(ControlValveRequest())
    assert res.required_cv_gpm > res.required_kv_m3_h > 0
    assert 0 < res.equal_pct_flow_fraction < res.linear_flow_fraction
