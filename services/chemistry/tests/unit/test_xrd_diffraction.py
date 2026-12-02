"""
Unit Tests for X-Ray Powder Diffraction & Bragg's Law Indexing.
"""
import pytest

from services.chemistry.app.models.xrd_diffraction import XrdSimulationRequest
from services.chemistry.app.services.xrd_diffraction_service import XrdDiffractionService


def test_xrd_bragg_peaks_and_scherrer_broadening():
    svc = XrdDiffractionService()
    assert len(svc.list_crystals()) >= 6

    si_large = svc.simulate(
        XrdSimulationRequest(crystal_id="si-diamond", wavelength_angstrom=1.5406, crystallite_size_nm=80.0)
    )
    si_nano = svc.simulate(
        XrdSimulationRequest(crystal_id="si-diamond", wavelength_angstrom=1.5406, crystallite_size_nm=15.0)
    )
    assert len(si_large.peaks) >= 4
    # First Si peak is (111) near 28.44 deg for Cu K-alpha
    assert (si_large.peaks[0].h, si_large.peaks[0].k, si_large.peaks[0].l) == (1, 1, 1)
    assert 28.0 <= si_large.peaks[0].two_theta_deg <= 29.0
    # Smaller crystallites yield broader FWHM
    assert si_nano.peaks[0].fwhm_deg > si_large.peaks[0].fwhm_deg

    with pytest.raises(KeyError):
        svc.simulate(XrdSimulationRequest(crystal_id="unknown-crystal"))
