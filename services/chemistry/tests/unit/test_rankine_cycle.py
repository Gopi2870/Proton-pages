from app.models.rankine_cycle import RankineCycleRequest
from app.services.rankine_cycle_service import RankineCycleService


def test_rankine_cycle_efficiency_and_back_work_ratio():
    req = RankineCycleRequest(
        boiler_pressure_bar=60.0,
        turbine_inlet_temp_c=480.0,
        condenser_pressure_bar=0.1,
    )
    res = RankineCycleService.simulate(req)
    assert 20.0 < res.thermal_efficiency_pct < 60.0
    assert res.net_power_mw > 0
    assert res.back_work_ratio_pct < 5.0
    assert len(res.curve) == 8
