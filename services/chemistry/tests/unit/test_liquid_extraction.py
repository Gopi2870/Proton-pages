from app.models.liquid_extraction import LiquidExtractionRequest
from app.services.liquid_extraction_service import LiquidExtractionService


def test_kremser_extraction_high_recovery():
    req = LiquidExtractionRequest(
        feed_flow_kg_s=2.0,
        solvent_flow_kg_s=1.5,
        distribution_coeff_m=2.2,
        feed_solute_mass_frac=0.12,
        num_stages=6,
    )
    res = LiquidExtractionService.simulate(req)
    assert res.extraction_factor_e == 1.65
    assert res.solute_recovery_pct > 95.0
    assert res.final_raffinate_x < req.feed_solute_mass_frac
    assert len(res.stage_profile) == 6


def test_kremser_unit_extraction_factor():
    req = LiquidExtractionRequest(
        feed_flow_kg_s=2.0,
        solvent_flow_kg_s=1.0,
        distribution_coeff_m=2.0,
        num_stages=4,
    )
    res = LiquidExtractionService.simulate(req)
    assert res.extraction_factor_e == 1.0
    assert abs(res.fraction_unextracted - 0.2) < 1e-4
