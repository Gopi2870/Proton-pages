"""
Unit Tests for Electrolyte Activity, Debye-Huckel Ionic Strength, and Kohlrausch Conductivity.
"""
import pytest

from services.chemistry.app.models.electrolyte import (
    ElectrolyteAnalysisRequest,
    SolutionSaltInput,
)
from services.chemistry.app.services.electrolyte_service import ElectrolyteService


def test_water_dielectric_and_dh_constants_at_298_15k():
    svc = ElectrolyteService()
    eps = svc.water_dielectric_constant(298.15)
    assert eps == pytest.approx(78.3, abs=0.2)
    a_val, b_val = svc.debye_huckel_constants(298.15, eps)
    assert a_val == pytest.approx(0.509, abs=0.005)
    assert b_val == pytest.approx(0.328, abs=0.005)


def test_mixed_electrolyte_ionic_strength_and_models():
    svc = ElectrolyteService()
    # 0.01 M CaCl2 (I = 0.03) + 0.02 M NaCl (I = 0.02) => total I = 0.05 M
    res = svc.analyze_solution(
        ElectrolyteAnalysisRequest(
            salts=[
                SolutionSaltInput(salt_id="salt-cacl2", molarity_m=0.01),
                SolutionSaltInput(salt_id="salt-nacl", molarity_m=0.02),
            ],
            model="extended_dh",
        )
    )
    assert res.ionic_strength_m == pytest.approx(0.05, abs=1e-4)
    # Divalent Ca2+ activity coefficient drops much steeper than monovalent Na+
    by_sym = {i.symbol: i for i in res.ions}
    assert by_sym["Ca2+"].gamma < by_sym["Na+"].gamma < 1.0
    assert res.specific_conductivity_ms_cm > 2.0
    assert len(res.molar_conductivity_curve) == 12


def test_weak_electrolyte_ostwald_dilution_and_unknown_salt():
    svc = ElectrolyteService()
    weak = svc.analyze_solution(
        ElectrolyteAnalysisRequest(
            salts=[SolutionSaltInput(salt_id="salt-ch3cooh", molarity_m=0.10)],
            model="davies",
        )
    )
    # 0.1 M Acetic acid is ~1.3% dissociated -> I << 0.1 M and gamma ~ 0.96
    assert weak.ionic_strength_m < 0.002
    assert weak.mean_ionic_gamma_primary > 0.94

    with pytest.raises(KeyError):
        svc.analyze_solution(
            ElectrolyteAnalysisRequest(
                salts=[SolutionSaltInput(salt_id="salt-unknown", molarity_m=0.05)]
            )
        )
