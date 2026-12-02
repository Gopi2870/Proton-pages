import math
from typing import List

from app.models.membrane_separation import (
    MembraneSeparationRequest,
    MembraneSeparationResponse,
    StageCutCurvePoint,
)


class MembraneSeparationService:
    """Scientific engine for Gas Permeation (Solution-Diffusion) and Reverse Osmosis."""

    # 1 GPU = 3.348e-10 mol / (m^2 * s * Pa)
    GPU_TO_SI = 3.348e-10

    @staticmethod
    def _solve_well_mixed_permeate(
        x_f: float, alpha: float, pr_ratio: float, theta: float
    ) -> tuple[float, float]:
        """Solve well-mixed stage-cut mass balance for binary gas permeation."""
        # Retentate composition x_r = (x_f - theta * y_p) / (1 - theta)
        # Iterate y_p = alpha * x_r / (1 + (alpha - 1) * x_r) adjusted for pressure ratio
        y_p = min(0.999, x_f * alpha / (1.0 + (alpha - 1.0) * x_f))
        for _ in range(25):
            x_r = max(1e-6, min(0.9999, (x_f - theta * y_p) / (1.0 - theta)))
            # Driving force ratio
            num = alpha * (x_r - pr_ratio * y_p)
            den = (x_r - pr_ratio * y_p) * alpha + ((1.0 - x_r) - pr_ratio * (1.0 - y_p))
            if den > 1e-9:
                y_new = max(1e-6, min(0.9999, num / den))
            else:
                y_new = y_p
            y_p = 0.5 * y_p + 0.5 * y_new
        x_r = max(1e-6, min(0.9999, (x_f - theta * y_p) / (1.0 - theta)))
        return y_p, x_r

    @classmethod
    def simulate(cls, req: MembraneSeparationRequest) -> MembraneSeparationResponse:
        alpha = req.permeance_a_gpu / req.permeance_b_gpu
        pr_ratio = min(0.95, req.permeate_pressure_bar / req.feed_pressure_bar)

        y_p, x_r = cls._solve_well_mixed_permeate(
            req.feed_mole_fraction_a, alpha, pr_ratio, req.stage_cut_theta
        )

        # Required membrane area A = (theta * F * y_p) / (P_A * (p_f * x_r - p_p * y_p))
        p_a_si = req.permeance_a_gpu * cls.GPU_TO_SI
        driving_force_pa = max(
            100.0,
            (req.feed_pressure_bar * x_r - req.permeate_pressure_bar * y_p) * 1e5,
        )
        area_m2 = (req.stage_cut_theta * req.feed_flow_mol_s * y_p) / (p_a_si * driving_force_pa)

        # Reverse osmosis calculations (NaCl MW = 58.44 g/mol, i = 2)
        temp_k = req.ro_temp_c + 273.15
        molarity_mol_l = req.ro_feed_conc_kg_m3 / 58.44
        # van 't Hoff osmotic pressure in bar (R = 0.08314 L*bar/(mol*K))
        pi_bar = 2.0 * molarity_mol_l * 0.08314 * temp_k
        net_dp_bar = max(0.0, req.ro_applied_pressure_bar - pi_bar)
        water_flux_lmh = req.ro_water_permeability_lmh_bar * net_dp_bar
        if water_flux_lmh + req.ro_salt_permeability_lmh > 0:
            rejection_pct = (water_flux_lmh / (water_flux_lmh + req.ro_salt_permeability_lmh)) * 100.0
        else:
            rejection_pct = 0.0

        curve: List[StageCutCurvePoint] = []
        for k in range(1, 10):
            th = k * 0.1
            yp_k, xr_k = cls._solve_well_mixed_permeate(
                req.feed_mole_fraction_a, alpha, pr_ratio, th
            )
            curve.append(
                StageCutCurvePoint(
                    stage_cut=round(th, 2),
                    permeate_purity_a=round(yp_k, 4),
                    retentate_purity_a=round(xr_k, 4),
                )
            )

        return MembraneSeparationResponse(
            mode=req.mode,
            selectivity_alpha=round(alpha, 3),
            permeate_purity_a=round(y_p, 4),
            retentate_purity_a=round(x_r, 4),
            required_area_m2=round(area_m2, 3),
            osmotic_pressure_bar=round(pi_bar, 3),
            water_flux_lmh=round(water_flux_lmh, 2),
            salt_rejection_pct=round(rejection_pct, 2),
            curve=curve,
        )
