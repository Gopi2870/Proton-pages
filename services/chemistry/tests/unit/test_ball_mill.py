from services.chemistry.app.models.ball_mill import BallMillRequest
from services.chemistry.app.services.ball_mill_service import BallMillService


def test_ball_mill_bond():
    res = BallMillService.simulate(BallMillRequest())
    assert res.specific_energy_kwh_t > 0
    assert res.motor_power_kw > res.shaft_power_kw
    assert res.reduction_ratio == 80.0
