"""
Service Layer for Complexometric EDTA Titrations:
- Exact 6-proton EDTA alpha_Y4- fraction across pH
- Conditional Formation Constant Kf' = alpha_Y4- * Kf
- Pre-equivalence, Equivalence, and Post-equivalence pM Titration Curve Solver
"""
import math
from typing import Dict, List

from services.chemistry.app.data.edta_chelometry_data import (
    EDTA_PKA_STEPS,
    METAL_EDTA_COMPLEXES,
)
from services.chemistry.app.models.edta_chelometry import (
    EdtaCurvePoint,
    EdtaTitrationRequest,
    EdtaTitrationResponse,
    MetalEdtaSpec,
)


class EdtaChelometryService:
    """Models conditional metal-EDTA chelation equilibria and pM titration curves."""

    def __init__(self) -> None:
        self._metals = [MetalEdtaSpec(**m) for m in METAL_EDTA_COMPLEXES]
        self._by_id: Dict[str, MetalEdtaSpec] = {m.id: m for m in self._metals}
        self._ka_vals = [10.0 ** (-pka) for pka in EDTA_PKA_STEPS]

    def list_metals(self) -> List[MetalEdtaSpec]:
        return list(self._metals)

    def alpha_y4(self, ph: float) -> float:
        """Fraction of uncomplexed EDTA present in the fully deprotonated Y^4- form."""
        h = 10.0 ** (-ph)
        # Compute cumulative products prod_{j=1..i} K_j for denominator
        k_prods = [1.0]
        running = 1.0
        for ka in self._ka_vals:
            running *= ka
            k_prods.append(running)
        n = len(self._ka_vals)
        denom = sum((h ** (n - i)) * k_prods[i] for i in range(n + 1))
        return k_prods[n] / max(1e-300, denom)

    def minimum_feasible_ph(self, log_kf: float, min_log_kf_prime: float = 6.0) -> float:
        """Binary search lowest pH giving conditional log Kf' >= min_log_kf_prime."""
        if log_kf < min_log_kf_prime:
            return 14.0
        lo, hi = 0.0, 14.0
        for _ in range(36):
            mid = 0.5 * (lo + hi)
            log_k_eff = math.log10(max(1e-300, self.alpha_y4(mid))) + log_kf
            if log_k_eff < min_log_kf_prime:
                lo = mid
            else:
                hi = mid
        return round(0.5 * (lo + hi), 2)

    def simulate_titration(self, req: EdtaTitrationRequest) -> EdtaTitrationResponse:
        metal = self._by_id.get(req.metal_id)
        if metal is None:
            raise KeyError(f"Unknown metal-EDTA ID '{req.metal_id}'.")

        alpha = self.alpha_y4(req.ph)
        kf_abs = 10.0 ** metal.log_kf
        kf_prime = max(1e-12, alpha * kf_abs)
        log_kf_prime = math.log10(kf_prime)

        v_eq = (req.metal_conc_m * req.analyte_volume_ml) / req.edta_titrant_m
        c_m_eq = (req.metal_conc_m * req.analyte_volume_ml) / (req.analyte_volume_ml + v_eq)

        # Solve quadratic [M]^2 + (1/Kf')*[M] - C_eq / Kf' = 0 at exact equivalence point
        disc_eq = (1.0 / kf_prime) ** 2 + (4.0 * c_m_eq) / kf_prime
        m_eq = 0.5 * (-(1.0 / kf_prime) + math.sqrt(disc_eq))
        pm_eq = -math.log10(max(1e-30, m_eq))

        max_v = 1.6 * v_eq
        volumes = sorted(
            {round(v_eq * f, 3) for f in (0.0, 0.1, 0.25, 0.5, 0.75, 0.9, 0.96, 0.99, 1.0, 1.01, 1.04, 1.1, 1.25, 1.4, 1.6)}
        )

        curve: List[EdtaCurvePoint] = []
        for v in volumes:
            total_vol = req.analyte_volume_ml + v
            c_m_total = (req.metal_conc_m * req.analyte_volume_ml) / total_vol
            c_y_total = (req.edta_titrant_m * v) / total_vol

            if v == 0.0:
                free_m = req.metal_conc_m
            else:
                # Exact unified equilibrium quadratic for 1:1 complexation:
                # Kf' * [M]^2 + (1 + Kf'*(C_Y - C_M))*[M] - C_M = 0
                b_coef = 1.0 + kf_prime * (c_y_total - c_m_total)
                disc = b_coef * b_coef + 4.0 * kf_prime * c_m_total
                free_m = (-b_coef + math.sqrt(disc)) / (2.0 * kf_prime)

            pm_val = -math.log10(max(1e-30, free_m))
            curve.append(
                EdtaCurvePoint(
                    volume_edta_ml=round(v, 2),
                    pm_value=round(pm_val, 3),
                    free_metal_m=float(f"{free_m:.4e}"),
                )
            )

        return EdtaTitrationResponse(
            metal=metal,
            ph=req.ph,
            alpha_y4_fraction=float(f"{alpha:.4e}"),
            log_kf_conditional=round(log_kf_prime, 3),
            kf_conditional=float(f"{kf_prime:.4e}"),
            equivalence_volume_ml=round(v_eq, 2),
            pm_at_equivalence=round(pm_eq, 2),
            quantitative_endpoint_feasible=(log_kf_prime >= 6.0),
            minimum_ph_estimate=self.minimum_feasible_ph(metal.log_kf),
            titration_curve=curve,
        )
