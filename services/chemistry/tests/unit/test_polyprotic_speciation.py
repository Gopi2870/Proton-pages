"""
Unit Tests for Polyprotic Acid-Base Alpha Speciation, Isoelectric Point, and Van Slyke Buffer Capacity.
"""
import pytest

from services.chemistry.app.models.polyprotic_speciation import PolyproticAnalysisRequest
from services.chemistry.app.services.polyprotic_speciation_service import (
    PolyproticSpeciationService,
)


def test_phosphoric_speciation_and_buffer_max_at_pka():
    svc = PolyproticSpeciationService()
    assert len(svc.list_systems()) >= 8

    # At pH == pKa2 (7.21), H2PO4- and HPO4^2- must each be near ~0.50 (sum of all == 1.0)
    res = svc.analyze(
        PolyproticAnalysisRequest(system_id="poly-phosphoric", total_conc_m=0.10, target_ph=7.21)
    )
    assert res.fractions_at_ph["H2PO4-"] == pytest.approx(0.50, abs=0.01)
    assert res.fractions_at_ph["HPO4^2-"] == pytest.approx(0.50, abs=0.01)
    assert sum(res.fractions_at_ph.values()) == pytest.approx(1.0, abs=1e-3)
    # Textbook maximum Van Slyke buffer capacity for C=0.10 M monoprotic peak is 0.576 * C = 0.0576
    assert res.buffer_capacity_at_ph == pytest.approx(0.0576, abs=0.002)


def test_amino_acid_isoelectric_points_and_unknown_system():
    svc = PolyproticSpeciationService()
    his = svc.analyze(PolyproticAnalysisRequest(system_id="poly-histidine", target_ph=7.58))
    assert his.isoelectric_point_pi == pytest.approx(7.59, abs=0.02)
    assert "Zwitterion" in his.dominant_species

    lys = svc.analyze(PolyproticAnalysisRequest(system_id="poly-lysine", target_ph=9.74))
    assert lys.isoelectric_point_pi == pytest.approx(9.74, abs=0.02)

    with pytest.raises(KeyError):
        svc.analyze(PolyproticAnalysisRequest(system_id="missing-acid"))
