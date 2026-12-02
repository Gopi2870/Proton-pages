from app.models.rotary_filtration import RotaryFiltrationRequest
from app.services.rotary_filtration_service import RotaryFiltrationService


def test_rotary_filtration_cake_rate_and_ruth_curve():
    req = RotaryFiltrationRequest(
        pressure_drop_pa=65000.0,
        slurry_conc_kg_m3=45.0,
        drum_area_m2=12.0,
        drum_speed_rpm=0.5,
    )
    res = RotaryFiltrationService.simulate(req)
    assert res.cycle_time_s == 120.0
    assert res.filtrate_rate_m3_h > 0
    assert res.dry_cake_rate_kg_h > 0
    assert len(res.curve) == 12
    assert res.curve[-1].t_over_v_s_m > res.curve[0].t_over_v_s_m


def test_higher_pressure_increases_filtrate_rate():
    low_p = RotaryFiltrationService.simulate(RotaryFiltrationRequest(pressure_drop_pa=30000.0))
    high_p = RotaryFiltrationService.simulate(RotaryFiltrationRequest(pressure_drop_pa=90000.0))
    assert high_p.filtrate_rate_m3_h > low_p.filtrate_rate_m3_h
