from app.models.refrigeration_cycle import RefrigerationCycleRequest
from app.services.refrigeration_cycle_service import RefrigerationCycleService


def test_refrigeration_cycle_cop_and_condenser_duty():
    req = RefrigerationCycleRequest(
        evaporator_temp_c=-10.0,
        condenser_temp_c=40.0,
        cooling_load_kw=35.0,
        compressor_efficiency=0.72,
    )
    res = RefrigerationCycleService.simulate(req)
    assert res.cop_carnot > res.cop_actual
    assert res.compressor_power_kw > 0
    assert abs(res.condenser_heat_kw - (35.0 + res.compressor_power_kw)) < 0.05
    assert len(res.curve) == 8
