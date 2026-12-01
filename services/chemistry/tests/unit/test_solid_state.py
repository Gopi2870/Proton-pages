"""
Unit tests for Solid-State Bandgap Varshni Scaling, Carrier Mass Action, and Fermi Shift.
"""
import math
import pytest
from services.chemistry.app.models.solid_state import BandSimulationRequest, DopingType
from services.chemistry.app.services.solid_state_service import SEMICONDUCTOR_LIBRARY, SolidStateService


def test_silicon_room_temp_varshni_and_mass_action():
    service = SolidStateService()
    res = service.simulate_bands(
        BandSimulationRequest(
            material_id="si",
            temperature_k=300.0,
            doping_type=DopingType.N_TYPE,
            dopant_concentration_cm3=1.0e16,
        )
    )
    assert 1.11 <= res.bandgap_at_t_ev <= 1.13
    assert 1090.0 <= res.optical_cutoff_wavelength_nm <= 1120.0
    # Mass-action law: n * p = ni^2
    assert math.isclose(
        res.electron_concentration_n_cm3 * res.hole_concentration_p_cm3,
        res.intrinsic_carrier_ni_cm3 ** 2,
        rel_tol=1e-4,
    )
    assert res.fermi_level_rel_vbm_ev > res.intrinsic_fermi_rel_vbm_ev


def test_p_type_vs_intrinsic_and_library_integrity():
    service = SolidStateService()
    assert len(SEMICONDUCTOR_LIBRARY) >= 10
    p_res = service.simulate_bands(
        BandSimulationRequest(
            material_id="gaas",
            temperature_k=300.0,
            doping_type=DopingType.P_TYPE,
            dopant_concentration_cm3=5.0e16,
        )
    )
    assert p_res.fermi_level_rel_vbm_ev < p_res.intrinsic_fermi_rel_vbm_ev
    assert p_res.hole_concentration_p_cm3 > p_res.electron_concentration_n_cm3

    with pytest.raises(KeyError):
        service.simulate_bands(BandSimulationRequest(material_id="unknown-crystal"))
