from services.chemistry.app.models.belt_conveyor import BeltConveyorRequest
from services.chemistry.app.services.belt_conveyor_service import BeltConveyorService


def test_belt_conveyor_cema():
    res = BeltConveyorService.simulate(BeltConveyorRequest())
    assert res.total_shaft_power_kw > 0
    assert res.motor_power_kw > res.total_shaft_power_kw
    assert res.effective_belt_tension_kn > 0
