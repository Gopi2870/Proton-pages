"""
Unit Tests for Inorganic Latimer Chains, Frost Volt-Equivalents, and Disproportionation Detection.
"""
import pytest

from services.chemistry.app.models.latimer_frost import PairwisePotentialRequest
from services.chemistry.app.services.latimer_frost_service import LatimerFrostService


def test_manganese_acid_frost_and_permanganate_to_mn2_potential():
    svc = LatimerFrostService()
    mn = svc.build_frost_diagram("latimer-mn-acid")
    assert mn.thermodynamic_sink_formula == "Mn2+"
    # MnO4^2- (0.56 < 2.26) and Mn3+ (0.95 < 1.51) must be flagged as disproportionation-prone
    assert "MnO4^2-" in mn.disproportionation_prone
    assert "Mn3+" in mn.disproportionation_prone

    # Standard MnO4- (+7) -> Mn2+ (+2) 5-electron reduction = (0.56 + 2*2.26 + 0.95 + 1.51) / 5 = 1.508 V
    pair = svc.compute_pairwise_potential(
        PairwisePotentialRequest(series_id="latimer-mn-acid", oxidized_state=7.0, reduced_state=2.0)
    )
    assert pair.electrons_n == 5.0
    assert pair.e0_volts == pytest.approx(1.508, abs=0.002)


def test_copper_and_hydrogen_peroxide_disproportionation_and_errors():
    svc = LatimerFrostService()
    cu = svc.build_frost_diagram("latimer-cu-acid")
    assert cu.disproportionation_prone == ["Cu+"]

    ox = svc.build_frost_diagram("latimer-o-acid")
    assert ox.disproportionation_prone == ["H2O2(aq)"]
    assert ox.thermodynamic_sink_formula == "H2O(l)"

    with pytest.raises(KeyError):
        svc.build_frost_diagram("missing-series")
    with pytest.raises(ValueError):
        svc.compute_pairwise_potential(
            PairwisePotentialRequest(series_id="latimer-cu-acid", oxidized_state=1.0, reduced_state=2.0)
        )
