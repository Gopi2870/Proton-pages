from app.models.combustion_flame import CombustionFlameRequest
from app.services.combustion_flame_service import CombustionFlameService


def test_methane_lean_combustion_adiabatic_flame():
    req = CombustionFlameRequest(fuel="methane", equivalence_ratio_phi=0.9, heat_loss_pct=5.0)
    res = CombustionFlameService.simulate(req)
    assert res.stoich_afr_mass == 17.2
    assert res.excess_air_pct > 10.0
    assert 1500.0 < res.adiabatic_flame_temp_c < 2100.0
    assert res.flue_o2_pct > 0
    assert len(res.curve) == 8
