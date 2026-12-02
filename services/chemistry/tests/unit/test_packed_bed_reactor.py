from app.models.packed_bed_reactor import PackedBedRequest
from app.services.packed_bed_reactor_service import PackedBedReactorService


def test_spherical_thiele_and_effectiveness_limits():
    # Small Thiele modulus -> effectiveness factor approaches 1.0
    eta_small = PackedBedReactorService.compute_effectiveness_factor(0.05, "sphere")
    assert 0.99 < eta_small <= 1.0

    # Large Thiele modulus -> effectiveness factor approaches 3 / phi
    eta_large = PackedBedReactorService.compute_effectiveness_factor(30.0, "sphere")
    assert abs(eta_large - (3.0 / 30.0)) < 0.01


def test_slab_and_cylinder_effectiveness():
    eta_slab = PackedBedReactorService.compute_effectiveness_factor(1.0, "slab")
    assert 0.75 < eta_slab < 0.77

    eta_cyl = PackedBedReactorService.compute_effectiveness_factor(2.0, "cylinder")
    assert 0.65 < eta_cyl < 0.75


def test_pbr_simulation_ergun_and_weisz_prater():
    req = PackedBedRequest(
        geometry="sphere",
        rate_constant_k=0.25,
        effective_diffusivity_de=2.0e-6,
        pellet_radius_m=0.002,
        bed_void_fraction=0.40,
        superficial_velocity_ms=1.0,
        bed_length_m=2.0,
    )
    res = PackedBedReactorService.simulate(req)
    assert res.thiele_modulus > 0
    assert 0 < res.effectiveness_factor <= 1.0
    assert res.ergun_dp_dl_pa_m > 0
    assert res.total_pressure_drop_pa > 0
    assert res.outlet_pressure_pa < req.inlet_pressure_pa
    assert 0 < res.outlet_conversion < 1.0
    assert len(res.axial_profile) == 26
    assert len(res.effectiveness_curve) == 13
