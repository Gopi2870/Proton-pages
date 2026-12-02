from services.chemistry.app.models.rotary_filter import RotaryFilterRequest
from services.chemistry.app.services.rotary_filter_service import RotaryFilterService


def test_rotary_filter_simulation():
    res = RotaryFilterService.simulate(RotaryFilterRequest())
    assert res.filtrate_flow_rate_m3_h > 0
    assert res.cake_production_kg_h > 0
    assert res.cake_thickness_mm > 0
