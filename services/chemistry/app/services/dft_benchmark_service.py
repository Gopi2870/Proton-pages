"""
Computational DFT Functional & Basis Set Benchmark Service.
"""
from typing import List
from services.chemistry.app.data.dft_benchmark_data import BASIS_SETS, DFT_FUNCTIONALS
from services.chemistry.app.models.dft_benchmark import (
    BasisSetSpec,
    DftBenchmarkPoint,
    DftBenchmarkRequest,
    DftBenchmarkResponse,
    DftFunctionalSpec,
)


class DftBenchmarkService:
    """Evaluates DFT functional + basis set accuracy and computational scaling."""

    def __init__(self) -> None:
        self._functionals = {item["id"]: DftFunctionalSpec(**item) for item in DFT_FUNCTIONALS}
        self._basis_sets = {item["id"]: BasisSetSpec(**item) for item in BASIS_SETS}

    def list_functionals(self) -> List[DftFunctionalSpec]:
        return list(self._functionals.values())

    def list_basis_sets(self) -> List[BasisSetSpec]:
        return list(self._basis_sets.values())

    def _base_mae_for_property(self, func: DftFunctionalSpec, target_property: str) -> float:
        if target_property == "barriers":
            return func.mae_barriers_kcal
        if target_property == "noncovalent":
            return func.mae_nci_kcal
        return func.mae_thermochem_kcal

    def evaluate_benchmark(self, req: DftBenchmarkRequest) -> DftBenchmarkResponse:
        if req.functional_id not in self._functionals:
            raise KeyError(f"Unknown functional_id: {req.functional_id}")
        if req.basis_set_id not in self._basis_sets:
            raise KeyError(f"Unknown basis_set_id: {req.basis_set_id}")

        func = self._functionals[req.functional_id]
        basis = self._basis_sets[req.basis_set_id]

        base_mae = self._base_mae_for_property(func, req.target_property)
        bsse = basis.bsse_penalty_kcal * (1.2 if req.target_property == "noncovalent" else 0.65)
        disp_adj = 0.0 if req.include_dispersion else (1.4 if req.target_property == "noncovalent" else 0.45)

        predicted_mae = round(base_mae + bsse + disp_adj, 3)

        # Formal N^3 DFT scaling normalized to 12-atom PBE/6-31G(d,p)
        atom_scale = (req.heavy_atom_count / 12.0) ** 3
        relative_cost = round(func.cost_factor * basis.cost_multiplier * atom_scale, 2)

        if predicted_mae <= 2.5:
            tier = "Chemical Accuracy (<= 2.5 kcal/mol)"
        elif predicted_mae <= 4.5:
            tier = "Quantitative Semi-Benchmark"
        else:
            tier = "Qualitative / Screening"

        recommendation = (
            f"{func.name}/{basis.name} achieves {predicted_mae:.2f} kcal/mol predicted MAE "
            f"for {req.target_property} at {relative_cost:.1f}x baseline cost."
        )

        ladder_comparison = [
            DftBenchmarkPoint(
                functional_id=f.id,
                functional_name=f.name,
                rung=f.rung,
                effective_mae_kcal=round(self._base_mae_for_property(f, req.target_property) + bsse + disp_adj, 3),
                relative_cost=round(f.cost_factor * basis.cost_multiplier * atom_scale, 2),
            )
            for f in self._functionals.values()
        ]

        return DftBenchmarkResponse(
            functional=func,
            basis_set=basis,
            target_property=req.target_property,
            base_mae_kcal=round(base_mae, 3),
            bsse_contribution_kcal=round(bsse, 3),
            dispersion_adjustment_kcal=round(disp_adj, 3),
            predicted_mae_kcal=predicted_mae,
            relative_compute_cost=relative_cost,
            accuracy_tier=tier,
            recommendation=recommendation,
            ladder_comparison=ladder_comparison,
        )
