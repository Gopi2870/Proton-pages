from services.chemistry.app.models.pipe_friction import PipeFrictionRequest
from services.chemistry.app.services.pipe_friction_service import PipeFrictionService


def test_pipe_friction_darcy():
    res = PipeFrictionService.simulate(PipeFrictionRequest())
    assert res.reynolds_number > 4000
    assert 0.01 < res.darcy_friction_factor < 0.05
    assert res.pressure_drop_kpa > 0
