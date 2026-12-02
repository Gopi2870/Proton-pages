from app.models.process_control import ProcessControlRequest
from app.services.process_control_service import ProcessControlService


def test_imc_tuning_settles_with_low_overshoot():
    req = ProcessControlRequest(tuning_rule="imc", setpoint_step=10.0)
    res = ProcessControlService.simulate(req)
    assert res.kc > 0
    assert res.overshoot_pct < 15.0
    assert res.iae > 0
    assert abs(res.trajectory[-1].process_variable - 10.0) < 0.2


def test_ziegler_nichols_has_higher_gain_than_imc():
    imc_res = ProcessControlService.simulate(ProcessControlRequest(tuning_rule="imc"))
    zn_res = ProcessControlService.simulate(ProcessControlRequest(tuning_rule="ziegler_nichols"))
    assert zn_res.kc > imc_res.kc
