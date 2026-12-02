from app.models.agitator_mixing import AgitatorMixingRequest
from app.services.agitator_mixing_service import AgitatorMixingService


def test_rushton_turbine_turbulent_power_number():
    res = AgitatorMixingService.simulate(AgitatorMixingRequest())
    assert res.reynolds_impeller > 10000
    assert res.power_number_np == 5.0
    assert res.shaft_power_kw > 0
    assert len(res.curve) == 8
