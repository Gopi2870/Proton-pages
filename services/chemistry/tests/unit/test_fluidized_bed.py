from app.models.fluidized_bed import FluidizedBedRequest
from app.services.fluidized_bed_service import FluidizedBedService


def test_fluidized_bed_regime_detection_and_expansion():
    req = FluidizedBedRequest(
        particle_diameter_m=0.0004,
        particle_density_kgm3=2500.0,
        superficial_velocity_ms=0.35,
    )
    res = FluidizedBedService.simulate(req)
    assert res.u_mf_ms > 0
    assert res.u_terminal_ms > res.u_mf_ms
    assert "Fluidized Bed" in res.operating_regime
    assert res.expanded_bed_height_m >= req.static_bed_height_m
    assert len(res.curve) == 15


def test_fixed_bed_regime_below_umf():
    req = FluidizedBedRequest(superficial_velocity_ms=0.01)
    res = FluidizedBedService.simulate(req)
    assert "Fixed Bed" in res.operating_regime
    assert res.expanded_bed_height_m == req.static_bed_height_m
