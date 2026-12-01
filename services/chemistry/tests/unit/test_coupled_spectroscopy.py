"""
Unit tests for Coupled 1H NMR + FTIR + EI-MS Elucidation Service & DBE Calculator.
"""
from services.chemistry.app.models.coupled_spectroscopy import FormulaDbeRequest
from services.chemistry.app.services.coupled_spectroscopy_service import (
    UNKNOWNS_BANK,
    CoupledSpectroscopyService,
)


def test_unknowns_integrity_and_lorentzian_synthesis():
    service = CoupledSpectroscopyService()
    summaries = service.list_unknowns()
    assert len(summaries) >= 6
    ids = [s.id for s in summaries]
    assert len(ids) == len(set(ids))

    detail = service.get_unknown("unk-ester-c4h8o2")
    assert detail is not None
    assert detail.dbe == 1
    assert len(detail.nmr_spectrum_curve) == 241
    assert len(detail.ir_spectrum_curve) == 141
    assert not hasattr(detail, "correct_structure")

    # Pascal splitting weights must sum to 1.0
    weights = service._pascal_weights(4)
    assert len(weights) == 4
    assert abs(sum(weights) - 1.0) < 1e-9
    assert abs(weights[1] - 0.375) < 1e-9


def test_verification_and_dbe_calculator():
    service = CoupledSpectroscopyService()
    wrong = service.verify_guess("unk-ester-c4h8o2", "Methyl propanoate")
    assert wrong is not None
    assert wrong.is_correct is False
    assert wrong.correct_structure == "Ethyl acetate"

    right = service.verify_guess("unk-ester-c4h8o2", "Ethyl acetate")
    assert right is not None
    assert right.is_correct is True

    # C7H7NO (benzamide) -> DBE = 5, odd MW (1 N)
    dbe_res = service.compute_dbe(FormulaDbeRequest(carbon=7, hydrogen=7, nitrogen=1, oxygen=1, halogen=0))
    assert dbe_res.dbe == 5.0
    assert dbe_res.even_electron_rule_valid is True
    assert dbe_res.nominal_mass == 121
    assert len(UNKNOWNS_BANK) >= 6
