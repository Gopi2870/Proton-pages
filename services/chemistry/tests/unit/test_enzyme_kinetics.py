"""
Unit Tests for Enzyme Catalysis, Inhibition Mechanisms & Hill/Haldane Kinetics.
"""
import pytest

from services.chemistry.app.models.enzyme_kinetics import EnzymeKineticsRequest
from services.chemistry.app.services.enzyme_kinetics_service import EnzymeKineticsService


def test_competitive_vs_uncompetitive_and_noncompetitive_effects():
    svc = EnzymeKineticsService()
    base = svc.simulate(
        EnzymeKineticsRequest(enzyme_id="enz-chymotrypsin", inhibitor_mode="none", max_substrate_mm=0.5)
    )
    comp = svc.simulate(
        EnzymeKineticsRequest(
            enzyme_id="enz-chymotrypsin",
            inhibitor_mode="competitive",
            inhibitor_conc_mm=0.05,
            k_ic_mm=0.05,
            max_substrate_mm=0.5,
        )
    )
    # Competitive inhibition preserves Vmax and doubles Km when [I] == K_ic
    assert comp.vmax_apparent_um_s == pytest.approx(base.vmax_apparent_um_s)
    assert comp.km_apparent_mm == pytest.approx(2.0 * base.km_apparent_mm, rel=1e-4)

    noncomp = svc.simulate(
        EnzymeKineticsRequest(
            enzyme_id="enz-chymotrypsin",
            inhibitor_mode="noncompetitive",
            inhibitor_conc_mm=0.05,
            k_ic_mm=0.05,
            max_substrate_mm=0.5,
        )
    )
    # Pure non-competitive preserves Km and halves Vmax when [I] == Ki
    assert noncomp.km_apparent_mm == pytest.approx(base.km_apparent_mm, rel=1e-4)
    assert noncomp.vmax_apparent_um_s == pytest.approx(0.5 * base.vmax_true_um_s, rel=1e-4)


def test_haldane_substrate_inhibition_and_mass_conservation():
    svc = EnzymeKineticsService()
    ache = svc.simulate(
        EnzymeKineticsRequest(
            enzyme_id="enz-ache", enzyme_conc_nm=2.0, max_substrate_mm=15.0
        )
    )
    velocities = [p.velocity_um_s for p in ache.saturation_curve]
    # Peak velocity must happen at intermediate [S], strictly before final high-[S] drop
    assert max(velocities) > velocities[-1]
    assert ache.progress_curve[-1].substrate_mm + ache.progress_curve[-1].product_mm == pytest.approx(
        15.0, abs=0.01
    )

    with pytest.raises(KeyError):
        svc.simulate(EnzymeKineticsRequest(enzyme_id="missing-enzyme"))
