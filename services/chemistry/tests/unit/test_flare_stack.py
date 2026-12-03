from services.chemistry.app.models.flare_stack import FlareStackRequest
from services.chemistry.app.services.flare_stack_service import FlareStackService


def test_flare_stack_radiation():
    res = FlareStackService.simulate(FlareStackRequest())
    assert res.heat_release_mw > 0
    assert res.heat_flux_kw_m2 > 0
    assert res.api521_limit_kw_m2 == 1.58
