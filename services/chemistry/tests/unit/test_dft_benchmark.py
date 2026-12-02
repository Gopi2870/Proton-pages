"""
Unit Tests for DFT Functional & Basis Set Benchmark Engine.
"""
import pytest

from services.chemistry.app.models.dft_benchmark import DftBenchmarkRequest
from services.chemistry.app.services.dft_benchmark_service import DftBenchmarkService


def test_dft_benchmark_accuracy_and_scaling():
    svc = DftBenchmarkService()
    assert len(svc.list_functionals()) >= 8
    assert len(svc.list_basis_sets()) >= 6

    wb97_tz = svc.evaluate_benchmark(
        DftBenchmarkRequest(
            functional_id="wb97xd",
            basis_set_id="def2-tzvp",
            target_property="noncovalent",
            heavy_atom_count=12,
            include_dispersion=True,
        )
    )
    pbe_dz = svc.evaluate_benchmark(
        DftBenchmarkRequest(
            functional_id="pbe",
            basis_set_id="6-31g-dp",
            target_property="noncovalent",
            heavy_atom_count=12,
            include_dispersion=False,
        )
    )
    assert wb97_tz.predicted_mae_kcal < pbe_dz.predicted_mae_kcal
    assert wb97_tz.relative_compute_cost > pbe_dz.relative_compute_cost
    assert len(wb97_tz.ladder_comparison) >= 8

    with pytest.raises(KeyError):
        svc.evaluate_benchmark(DftBenchmarkRequest(functional_id="unknown-func"))
