from app.models.cooling_tower import CoolingTowerRequest
from app.services.cooling_tower_service import CoolingTowerService


def test_cooling_tower_merkel_ntu_and_evaporation():
    req = CoolingTowerRequest(
        water_inlet_temp_c=42.0,
        water_outlet_temp_c=28.0,
        air_wet_bulb_temp_c=22.0,
        water_flow_kg_s=50.0,
        liquid_to_gas_ratio=1.2,
    )
    res = CoolingTowerService.simulate(req)
    assert res.cooling_range_c == 14.0
    assert res.approach_c == 6.0
    assert res.merkel_ntu > 0.5
    assert res.evaporation_loss_kg_s > 0
    assert len(res.curve) == 11


def test_closer_approach_requires_higher_ntu():
    wide_app = CoolingTowerService.simulate(
        CoolingTowerRequest(water_outlet_temp_c=30.0, air_wet_bulb_temp_c=20.0)
    )
    tight_app = CoolingTowerService.simulate(
        CoolingTowerRequest(water_outlet_temp_c=24.0, air_wet_bulb_temp_c=20.0)
    )
    assert tight_app.merkel_ntu > wide_app.merkel_ntu
