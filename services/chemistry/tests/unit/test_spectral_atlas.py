"""
Unit Tests for Multi-Technique NMR / FTIR / MS Spectral Atlas & Peak Diagnosis.
"""
import pytest

from services.chemistry.app.models.spectral_atlas import SpectralDiagnosisRequest
from services.chemistry.app.services.spectral_atlas_service import SpectralAtlasService


def test_aldehyde_and_nitrile_multi_peak_diagnosis():
    svc = SpectralAtlasService()
    assert len(svc.list_motifs()) >= 12
    assert len(svc.list_motifs("Carbonyl")) >= 5

    # Aldehyde signature: 1725 cm^-1 + 9.82 ppm 1H + 196 ppm 13C + m/z 29
    ald = svc.diagnose_peaks(
        SpectralDiagnosisRequest(
            observed_ir_cm1=1725.0,
            observed_1h_ppm=9.82,
            observed_13c_ppm=196.0,
            observed_ms_ion=29,
        )
    )
    assert ald.matches[0].motif.id == "spec-aldehyde-cho"
    assert ald.matches[0].confidence_score == pytest.approx(100.0)

    # Nitrile signature: 2245 cm^-1 + 118 ppm 13C
    nitrile = svc.diagnose_peaks(
        SpectralDiagnosisRequest(observed_ir_cm1=2245.0, observed_13c_ppm=118.0)
    )
    assert nitrile.matches[0].motif.id == "spec-nitrile-cn"
    assert nitrile.matches[0].confidence_score == pytest.approx(100.0)


def test_empty_diagnosis_query_raises_value_error():
    svc = SpectralAtlasService()
    with pytest.raises(ValueError):
        svc.diagnose_peaks(SpectralDiagnosisRequest())
