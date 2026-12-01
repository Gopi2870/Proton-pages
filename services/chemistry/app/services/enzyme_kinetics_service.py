"""
Service Layer for Enzyme Catalysis Kinetics:
- Michaelis-Menten, Hill Allosteric Sigmoidal, and Haldane Substrate Inhibition
- Competitive, Uncompetitive, and Non-Competitive Reversible Inhibition Factors (alpha, alpha')
- Lineweaver-Burk Double Reciprocal Parameters & RK4 Substrate Depletion Progress Curve
"""
from typing import Dict, List

from services.chemistry.app.data.enzyme_kinetics_data import ENZYME_CATALYST_PRESETS
from services.chemistry.app.models.enzyme_kinetics import (
    EnzymeKineticsRequest,
    EnzymeKineticsResponse,
    EnzymePresetSpec,
    ProgressPoint,
    SaturationPoint,
)


class EnzymeKineticsService:
    """Computes steady-state enzyme velocities, apparent constants, and progress trajectories."""

    def __init__(self) -> None:
        self._presets = [EnzymePresetSpec(**p) for p in ENZYME_CATALYST_PRESETS]
        self._preset_map: Dict[str, EnzymePresetSpec] = {p.id: p for p in self._presets}

    def list_presets(self) -> List[EnzymePresetSpec]:
        return list(self._presets)

    @staticmethod
    def _inhibition_alphas(req: EnzymeKineticsRequest) -> tuple[float, float]:
        if req.inhibitor_mode == "none" or req.inhibitor_conc_mm <= 0.0:
            return 1.0, 1.0
        if req.inhibitor_mode == "competitive":
            return 1.0 + req.inhibitor_conc_mm / req.k_ic_mm, 1.0
        if req.inhibitor_mode == "uncompetitive":
            return 1.0, 1.0 + req.inhibitor_conc_mm / req.k_iu_mm
        # Non-competitive (K_ic == K_iu behavior anchored on k_ic_mm)
        alpha = 1.0 + req.inhibitor_conc_mm / req.k_ic_mm
        return alpha, alpha

    @staticmethod
    def _velocity_um_s(
        s_mm: float,
        vmax_um_s: float,
        km_mm: float,
        hill_n: float,
        ksi_mm: float | None,
        alpha: float,
        alpha_prime: float,
    ) -> float:
        if s_mm <= 0.0:
            return 0.0
        if ksi_mm and ksi_mm > 0.0:
            denom = alpha * km_mm + s_mm * (alpha_prime + (s_mm / ksi_mm))
            return (vmax_um_s * s_mm) / denom
        if abs(hill_n - 1.0) > 1e-6:
            s_n = s_mm ** hill_n
            km_n = (alpha * km_mm) ** hill_n
            return (vmax_um_s * s_n) / (alpha_prime * km_n + s_n)
        return (vmax_um_s * s_mm) / (alpha * km_mm + alpha_prime * s_mm)

    def simulate(self, req: EnzymeKineticsRequest) -> EnzymeKineticsResponse:
        preset = self._preset_map.get(req.enzyme_id)
        if preset is None:
            raise KeyError(f"Unknown enzyme preset '{req.enzyme_id}'.")

        # [E]_T in uM = enzyme_conc_nm * 1e-3
        e_total_um = req.enzyme_conc_nm * 1e-3
        vmax_true = preset.kcat_per_s * e_total_um

        alpha, alpha_prime = self._inhibition_alphas(req)
        vmax_app = vmax_true / alpha_prime
        km_app = preset.km_mm * (alpha / alpha_prime)
        # kcat / Km in M^-1 s^-1: kcat / (Km_mm * 1e-3)
        cat_eff = preset.kcat_per_s / (preset.km_mm * 1e-3)

        saturation: List[SaturationPoint] = []
        n_pts = 20
        for i in range(n_pts + 1):
            s_val = (req.max_substrate_mm * i) / n_pts
            v_inh = self._velocity_um_s(
                s_val, vmax_true, preset.km_mm, preset.hill_n, preset.ksi_mm, alpha, alpha_prime
            )
            v_uninh = self._velocity_um_s(
                s_val, vmax_true, preset.km_mm, preset.hill_n, preset.ksi_mm, 1.0, 1.0
            )
            inv_s = round(1.0 / s_val, 4) if s_val > 0 else None
            inv_v = round(1.0 / v_inh, 4) if v_inh > 1e-9 else None
            saturation.append(
                SaturationPoint(
                    substrate_mm=round(s_val, 4),
                    velocity_um_s=round(v_inh, 4),
                    uninhibited_um_s=round(v_uninh, 4),
                    inv_substrate_mm=inv_s,
                    inv_velocity=inv_v,
                )
            )

        # RK4 integration of d[S]/dt = -v([S]) [mM/s = uM/s * 1e-3] over adaptive timescale
        def ds_dt(s_cur: float) -> float:
            if s_cur <= 0.0:
                return 0.0
            v_cur = self._velocity_um_s(
                s_cur, vmax_true, preset.km_mm, preset.hill_n, preset.ksi_mm, alpha, alpha_prime
            )
            return -v_cur * 1e-3

        s0 = req.max_substrate_mm
        v0 = max(1e-6, -ds_dt(s0))
        t_horizon = min(600.0, max(5.0, (2.2 * s0) / v0))
        steps = 24
        dt = t_horizon / steps
        s_curr = s0
        progress: List[ProgressPoint] = [
            ProgressPoint(time_s=0.0, substrate_mm=round(s_curr, 4), product_mm=0.0)
        ]
        for idx in range(1, steps + 1):
            k1 = ds_dt(s_curr)
            k2 = ds_dt(max(0.0, s_curr + 0.5 * dt * k1))
            k3 = ds_dt(max(0.0, s_curr + 0.5 * dt * k2))
            k4 = ds_dt(max(0.0, s_curr + dt * k3))
            s_curr = max(0.0, s_curr + (dt / 6.0) * (k1 + 2.0 * k2 + 2.0 * k3 + k4))
            progress.append(
                ProgressPoint(
                    time_s=round(idx * dt, 2),
                    substrate_mm=round(s_curr, 4),
                    product_mm=round(s0 - s_curr, 4),
                )
            )

        slope = round(km_app / vmax_app, 5) if abs(preset.hill_n - 1.0) < 1e-6 else None
        y_int = round(1.0 / vmax_app, 5)

        return EnzymeKineticsResponse(
            enzyme=preset,
            inhibitor_mode=req.inhibitor_mode,
            vmax_true_um_s=round(vmax_true, 4),
            vmax_apparent_um_s=round(vmax_app, 4),
            km_apparent_mm=round(km_app, 4),
            catalytic_efficiency_m_inv_s=round(cat_eff, 1),
            lineweaver_slope=slope,
            lineweaver_y_intercept=y_int,
            saturation_curve=saturation,
            progress_curve=progress,
        )
