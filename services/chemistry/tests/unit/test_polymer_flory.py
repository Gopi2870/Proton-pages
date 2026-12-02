"""
Unit Tests for Polymer Molecular Weight Distributions & Flory-Huggins Thermodynamics.
"""
import pytest

from services.chemistry.app.models.polymer_flory import FloryHugginsRequest
from services.chemistry.app.services.polymer_flory_service import PolymerFloryService


def test_flory_huggins_miscibility_and_mwd():
    svc = PolymerFloryService()
    assert len(svc.list_systems()) >= 5

    above_theta = svc.analyze(
        FloryHugginsRequest(
            system_id="ps-cyclohexane",
            degree_of_polymerization=1000,
            volume_fraction_polymer=0.15,
            temperature_k=320.0,
            schultz_z=2.0,
        )
    )
    below_theta = svc.analyze(
        FloryHugginsRequest(
            system_id="ps-cyclohexane",
            degree_of_polymerization=1000,
            volume_fraction_polymer=0.15,
            temperature_k=280.0,
            schultz_z=2.0,
        )
    )
    assert above_theta.chi_parameter < below_theta.chi_parameter
    assert above_theta.pdi == 1.5
    assert above_theta.mw_g_mol > above_theta.mn_g_mol
    assert above_theta.intrinsic_viscosity_ml_g > 0
    assert len(above_theta.phase_curve) == 19

    with pytest.raises(KeyError):
        svc.analyze(FloryHugginsRequest(system_id="unknown-polymer"))
