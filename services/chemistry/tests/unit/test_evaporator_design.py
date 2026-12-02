from app.models.evaporator_design import EvaporatorRequest
from app.services.evaporator_design_service import EvaporatorDesignService


def test_multiple_effect_evaporator_steam_economy():
    req = EvaporatorRequest(
        feed_flow_kg_h=10000.0,
        feed_solids_frac=0.10,
        product_solids_frac=0.50,
        num_effects=3,
    )
    res = EvaporatorDesignService.simulate(req)
    assert res.total_evaporation_kg_h == 8000.0
    assert res.product_flow_kg_h == 2000.0
    assert res.steam_economy > 2.0
    assert res.area_per_effect_m2 > 0
    assert len(res.effects) == 3
