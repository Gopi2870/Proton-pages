"""
Service Layer for CSTR vs. PFR Levenspiel Reactor Sizing, Tanks-in-Series Optimization,
Damkohler Scaling, and Adiabatic Energy Balance.
"""
import math
from typing import Dict, List

from services.chemistry.app.data.reactor_design_data import REACTOR_SYSTEM_PRESETS
from services.chemistry.app.models.reactor_design import (
    LevenspielPoint,
    ReactorDesignRequest,
    ReactorDesignResponse,
    ReactorPresetSpec,
)

GAS_CONSTANT_KJ_MOL_K = 8.314462618e-3


class ReactorDesignService:
    """Solves isothermal and adiabatic reactor sizing equations for CSTR, CSTR cascade, and PFR."""

    def __init__(self) -> None:
        self._presets = [ReactorPresetSpec(**p) for p in REACTOR_SYSTEM_PRESETS]
        self._preset_map: Dict[str, ReactorPresetSpec] = {p.id: p for p in self._presets}

    def list_presets(self) -> List[ReactorPresetSpec]:
        return list(self._presets)

    @staticmethod
    def _rate(k: float, ca0: float, order: float, x: float) -> float:
        conc = max(1e-12, ca0 * (1.0 - x))
        return max(1e-12, k * (conc ** order))

    def _pfr_volume_simpson(self, k: float, ca0: float, fa0: float, order: float, x_target: float) -> float:
        """Composite Simpson quadrature of integral_0^X F_A0 / (-r_A(X)) dX."""
        n_intervals = 200
        h = x_target / n_intervals
        total = 0.0
        for i in range(n_intervals + 1):
            x_i = i * h
            fx = fa0 / self._rate(k, ca0, order, x_i)
            weight = 1 if (i == 0 or i == n_intervals) else (4 if i % 2 == 1 else 2)
            total += weight * fx
        return (h / 3.0) * total

    def _cstr_series_total_volume(
        self, k: float, ca0: float, fa0: float, v0: float, order: float, x_target: float, n_tanks: int
    ) -> float:
        """Solve equal-volume N-CSTR cascade volume giving conversion x_target via bisection on tau_each."""
        if n_tanks == 1:
            return (fa0 * x_target) / self._rate(k, ca0, order, x_target)

        def simulate_cascade(v_each: float) -> float:
            tau = v_each / v0
            c_curr = ca0
            for _ in range(n_tanks):
                # Solve c_next + tau * k * c_next^order = c_curr via bisection in [0, c_curr]
                lo, hi = 0.0, c_curr
                for _it in range(45):
                    mid = 0.5 * (lo + hi)
                    lhs = mid + tau * k * (mid ** order)
                    if lhs < c_curr:
                        lo = mid
                    else:
                        hi = mid
                c_curr = 0.5 * (lo + hi)
            return 1.0 - (c_curr / ca0)

        v_single = (fa0 * x_target) / self._rate(k, ca0, order, x_target)
        lo_v, hi_v = 1e-6, v_single
        for _ in range(50):
            mid_v = 0.5 * (lo_v + hi_v)
            if simulate_cascade(mid_v) < x_target:
                lo_v = mid_v
            else:
                hi_v = mid_v
        return 0.5 * (lo_v + hi_v) * n_tanks

    def design_reactors(self, req: ReactorDesignRequest) -> ReactorDesignResponse:
        preset = self._preset_map.get(req.preset_id)
        if preset is None:
            raise KeyError(f"Unknown reactor reaction preset '{req.preset_id}'.")

        k = preset.a_preexp * math.exp(-preset.ea_kj_mol / (GAS_CONSTANT_KJ_MOL_K * req.temperature_k))
        fa0 = req.volumetric_flow_l_s * req.ca0_mol_l
        rate_exit = self._rate(k, req.ca0_mol_l, preset.reaction_order, req.target_conversion)

        v_cstr = (fa0 * req.target_conversion) / rate_exit
        v_pfr = self._pfr_volume_simpson(k, req.ca0_mol_l, fa0, preset.reaction_order, req.target_conversion)
        v_series = self._cstr_series_total_volume(
            k,
            req.ca0_mol_l,
            fa0,
            req.volumetric_flow_l_s,
            preset.reaction_order,
            req.target_conversion,
            req.cstr_tanks_in_series,
        )

        tau_cstr = v_cstr / req.volumetric_flow_l_s
        tau_pfr = v_pfr / req.volumetric_flow_l_s
        da_pfr = tau_pfr * k * (req.ca0_mol_l ** (preset.reaction_order - 1.0))

        # Adiabatic temperature change dT = (-dHrxn * X) / Cp_mix
        delta_t_ad = (-preset.delta_h_rxn_kj_mol * 1000.0 * req.target_conversion) / preset.cp_mix_j_mol_k
        t_adiabatic = req.temperature_k + delta_t_ad

        curve: List[LevenspielPoint] = []
        steps = 20
        for i in range(steps + 1):
            x_val = round((req.target_conversion * i) / steps, 4)
            r_val = self._rate(k, req.ca0_mol_l, preset.reaction_order, x_val)
            curve.append(
                LevenspielPoint(
                    conversion_x=x_val,
                    rate_mol_l_s=round(r_val, 6),
                    fa0_over_rate_l=round(fa0 / r_val, 3),
                )
            )

        return ReactorDesignResponse(
            preset_id=preset.id,
            reaction_name=preset.name,
            equation=preset.equation,
            reaction_order=preset.reaction_order,
            k_rate_constant=round(k, 6),
            fa0_mol_s=round(fa0, 4),
            cstr_single_volume_l=round(v_cstr, 2),
            pfr_volume_l=round(v_pfr, 2),
            cstr_to_pfr_volume_ratio=round(v_cstr / max(1e-9, v_pfr), 3),
            cstr_series_total_volume_l=round(v_series, 2),
            cstr_space_time_s=round(tau_cstr, 2),
            pfr_space_time_s=round(tau_pfr, 2),
            damkohler_pfr=round(da_pfr, 3),
            adiabatic_outlet_temp_k=round(t_adiabatic, 2),
            levenspiel_curve=curve,
        )
