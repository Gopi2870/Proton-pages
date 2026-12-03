from services.chemistry.app.models.refrigeration import RefrigerationRequest
from services.chemistry.app.services.refrigeration_service import RefrigerationService


def test_refrigeration_cop():
    res = RefrigerationService.simulate(RefrigerationRequest())
    assert res.carnot_cop > res.actual_cop > 1.0
    assert res.condenser_heat_rejection_kw > 50.0
    assert res.tons_of_refrigeration > 0
