"""
Unit Tests for Green Chemistry E-Factor, PMI, Atom Economy & CHEM21 Solvent Guide.
"""
import pytest

from services.chemistry.app.models.green_chemistry import GreenMetricsRequest
from services.chemistry.app.services.green_chemistry_service import GreenChemistryService


def test_green_vs_hazardous_process_evaluation():
    svc = GreenChemistryService()
    assert len(svc.list_solvents()) >= 15
    assert len(svc.list_solvents("Recommended")) >= 4
    assert len(svc.list_benchmarks()) >= 3

    # Commercial green Sildenafil-like process
    green = svc.evaluate_process(
        GreenMetricsRequest(
            product_mass_kg=1.0,
            reactants_mass_kg=1.38,
            stoich_reactants_mw_sum=524.6,
            product_mw=474.58,
            solvent_id="solv-etoac",
            solvent_mass_kg=4.8,
            solvent_recovery_fraction=0.85,
            aqueous_waste_kg=1.5,
        )
    )
    assert green.atom_economy_pct == pytest.approx(90.47, abs=0.1)
    assert green.e_factor_net < 5.0
    assert green.process_mass_intensity_pmi == pytest.approx(green.e_factor_net + 1.0, abs=0.01)
    assert "Excellent" in green.sustainability_rating

    # High-waste DCM discovery route
    haz = svc.evaluate_process(
        GreenMetricsRequest(
            product_mass_kg=1.0,
            reactants_mass_kg=3.4,
            stoich_reactants_mw_sum=485.0,
            product_mw=280.3,
            solvent_id="solv-dcm",
            solvent_mass_kg=95.0,
            solvent_recovery_fraction=0.0,
            aqueous_waste_kg=24.0,
        )
    )
    assert haz.e_factor_net > 100.0
    assert any("Dichloromethane" in rec for rec in haz.recommendations)


def test_unknown_solvent_raises_key_error():
    svc = GreenChemistryService()
    with pytest.raises(KeyError):
        svc.evaluate_process(GreenMetricsRequest(solvent_id="unknown-solvent"))
