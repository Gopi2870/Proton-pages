from services.chemistry.app.models.flotation import FlotationRequest
from services.chemistry.app.services.flotation_service import FlotationService


def test_flotation_kinetics():
    res = FlotationService.simulate(FlotationRequest())
    assert 0 < res.single_cell_recovery < res.bank_recovery_fraction <= 0.92
    assert res.tailings_grade_pct < 1.5
    assert res.enrichment_ratio > 1.0
