from app.models.flash_drum import FlashComponentInput, FlashDrumRequest
from app.services.flash_drum_service import FlashDrumService


def test_rachford_rice_two_phase_vle():
    req = FlashDrumRequest()
    res = FlashDrumService.simulate(req)
    assert res.phase_state == "Two-Phase VLE"
    assert 0.0 < res.vapor_fraction_v_f < 1.0
    assert abs(sum(c.x_liquid for c in res.components) - 1.0) < 1e-3
    assert abs(sum(c.y_vapor for c in res.components) - 1.0) < 1e-3


def test_subcooled_liquid_and_superheated_vapor():
    sub = FlashDrumService.simulate(
        FlashDrumRequest(
            components=[
                FlashComponentInput(name="A", z_feed=0.5, k_value=0.4),
                FlashComponentInput(name="B", z_feed=0.5, k_value=0.2),
            ]
        )
    )
    assert sub.phase_state == "Subcooled Liquid"
    assert sub.vapor_fraction_v_f == 0.0
