from app.models.cyclone_separator import CycloneSeparatorRequest
from app.services.cyclone_separator_service import CycloneSeparatorService


def test_cyclone_lapple_cut_diameter_and_grade_curve():
    req = CycloneSeparatorRequest(
        cyclone_diameter_m=0.6,
        inlet_velocity_ms=18.0,
        particle_density_kgm3=2400.0,
        target_particle_um=10.0,
    )
    res = CycloneSeparatorService.simulate(req)
    assert 0.5 < res.cut_diameter_um < 10.0
    assert res.target_efficiency_pct > 50.0
    assert res.pressure_drop_pa > 0
    assert len(res.grade_curve) == 12
    assert res.grade_curve[-1].efficiency_pct > res.grade_curve[0].efficiency_pct


def test_higher_velocity_reduces_cut_diameter():
    low_v = CycloneSeparatorService.simulate(CycloneSeparatorRequest(inlet_velocity_ms=10.0))
    high_v = CycloneSeparatorService.simulate(CycloneSeparatorRequest(inlet_velocity_ms=25.0))
    assert high_v.cut_diameter_um < low_v.cut_diameter_um
    assert high_v.pressure_drop_pa > low_v.pressure_drop_pa
