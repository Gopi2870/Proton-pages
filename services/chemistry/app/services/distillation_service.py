"""
Service Layer for Antoine Vapor-Liquid Equilibrium (Bubble-Point Bisection, Margules Activity)
and McCabe-Thiele Theoretical Stage Stepping.
"""
import math
from typing import Dict, List

from services.chemistry.app.data.distillation_data import (
    ANTOINE_COMPONENTS,
    BINARY_COLUMN_PRESETS,
)
from services.chemistry.app.models.distillation import (
    AntoineComponentSpec,
    BinaryColumnPreset,
    DistillationDesignRequest,
    DistillationDesignResponse,
    McCabePoint,
    VlePoint,
)


class DistillationService:
    """Computes binary T-xy / y-x VLE envelopes and steps McCabe-Thiele equilibrium trays."""

    def __init__(self) -> None:
        self._components = [AntoineComponentSpec(**c) for c in ANTOINE_COMPONENTS]
        self._comp_map: Dict[str, AntoineComponentSpec] = {c.id: c for c in self._components}
        self._presets = [BinaryColumnPreset(**p) for p in BINARY_COLUMN_PRESETS]
        self._preset_map: Dict[str, BinaryColumnPreset] = {p.id: p for p in self._presets}

    def list_components(self) -> List[AntoineComponentSpec]:
        return list(self._components)

    def list_presets(self) -> List[BinaryColumnPreset]:
        return list(self._presets)

    @staticmethod
    def psat_mmhg(comp: AntoineComponentSpec, temp_c: float) -> float:
        return 10.0 ** (comp.antoine_a - (comp.antoine_b / (temp_c + comp.antoine_c)))

    @staticmethod
    def margules_gammas(x1: float, a12: float, a21: float) -> tuple[float, float]:
        x2 = 1.0 - x1
        g1 = math.exp((x2 ** 2) * (a12 + 2.0 * (a21 - a12) * x1))
        g2 = math.exp((x1 ** 2) * (a21 + 2.0 * (a12 - a21) * x2))
        return g1, g2

    def bubble_point_and_y(
        self,
        c1: AntoineComponentSpec,
        c2: AntoineComponentSpec,
        x1: float,
        p_mmhg: float,
        a12: float,
        a21: float,
    ) -> tuple[float, float, float]:
        """Solve x1*gamma1*P1sat(T) + (1-x1)*gamma2*P2sat(T) = P_total for bubble temperature."""
        x1 = max(0.0, min(1.0, x1))
        x2 = 1.0 - x1
        g1, g2 = self.margules_gammas(x1, a12, a21)

        lo, hi = -20.0, 220.0
        for _ in range(48):
            mid = 0.5 * (lo + hi)
            p_calc = x1 * g1 * self.psat_mmhg(c1, mid) + x2 * g2 * self.psat_mmhg(c2, mid)
            if p_calc < p_mmhg:
                lo = mid
            else:
                hi = mid
        t_bubble = 0.5 * (lo + hi)
        p1 = self.psat_mmhg(c1, t_bubble)
        p2 = self.psat_mmhg(c2, t_bubble)
        y1 = (x1 * g1 * p1) / p_mmhg
        alpha = (g1 * p1) / max(1e-9, g2 * p2)
        return t_bubble, min(1.0, max(0.0, y1)), alpha

    def _equilibrium_x_from_y(
        self,
        c1: AntoineComponentSpec,
        c2: AntoineComponentSpec,
        y_target: float,
        p_mmhg: float,
        a12: float,
        a21: float,
    ) -> float:
        """Invert monotonic binary y(x) curve via bisection for McCabe-Thiele horizontal step."""
        lo, hi = 0.0, 1.0
        for _ in range(42):
            mid = 0.5 * (lo + hi)
            _, y_mid, _ = self.bubble_point_and_y(c1, c2, mid, p_mmhg, a12, a21)
            if y_mid < y_target:
                lo = mid
            else:
                hi = mid
        return 0.5 * (lo + hi)

    def design_column(self, req: DistillationDesignRequest) -> DistillationDesignResponse:
        preset = self._preset_map.get(req.preset_id)
        if preset is None:
            raise KeyError(f"Unknown distillation preset '{req.preset_id}'.")
        if not (req.x_bottoms < req.z_feed < req.x_distillate):
            raise ValueError("Require x_bottoms < z_feed < x_distillate for valid column mass balance.")

        c1 = self._comp_map[preset.light_key_id]
        c2 = self._comp_map[preset.heavy_key_id]

        vle_curve: List[VlePoint] = []
        alpha_sum = 0.0
        for i in range(21):
            x_val = round(i * 0.05, 3)
            t_b, y_v, alp = self.bubble_point_and_y(
                c1, c2, x_val, req.pressure_mmhg, preset.margules_a12, preset.margules_a21
            )
            alpha_sum += alp
            vle_curve.append(
                VlePoint(
                    x_liquid=x_val,
                    y_vapor=round(y_v, 4),
                    temp_c=round(t_b, 2),
                    alpha_relative=round(alp, 3),
                )
            )
        avg_alpha = alpha_sum / len(vle_curve)

        # Feed pinch composition on equilibrium curve at x_q for R_min
        if abs(req.q_feed - 1.0) < 1e-6:
            x_pinch = req.z_feed
        else:
            # Solve q-line y = (q/(q-1)) x - z_f/(q-1) vs y_eq(x)
            lo_q, hi_q = req.x_bottoms, req.x_distillate
            for _ in range(40):
                mid_q = 0.5 * (lo_q + hi_q)
                _, y_eq, _ = self.bubble_point_and_y(
                    c1, c2, mid_q, req.pressure_mmhg, preset.margules_a12, preset.margules_a21
                )
                y_qline = (req.q_feed / (req.q_feed - 1.0)) * mid_q - (req.z_feed / (req.q_feed - 1.0))
                if req.q_feed > 1.0:
                    if y_qline < y_eq:
                        lo_q = mid_q
                    else:
                        hi_q = mid_q
                else:
                    if y_qline > y_eq:
                        lo_q = mid_q
                    else:
                        hi_q = mid_q
            x_pinch = 0.5 * (lo_q + hi_q)

        _, y_pinch, _ = self.bubble_point_and_y(
            c1, c2, x_pinch, req.pressure_mmhg, preset.margules_a12, preset.margules_a21
        )
        slope_min = (req.x_distillate - y_pinch) / max(1e-6, req.x_distillate - x_pinch)
        r_min = max(0.05, slope_min / max(1e-6, 1.0 - slope_min))
        r_actual = max(req.reflux_ratio, r_min * 1.15)

        # Intersection of Rectifying Operating Line & q-line
        slope_rect = r_actual / (r_actual + 1.0)
        intercept_rect = req.x_distillate / (r_actual + 1.0)
        if abs(req.q_feed - 1.0) < 1e-6:
            x_int = req.z_feed
        else:
            slope_q = req.q_feed / (req.q_feed - 1.0)
            intercept_q = -req.z_feed / (req.q_feed - 1.0)
            x_int = (intercept_rect - intercept_q) / max(1e-6, slope_q - slope_rect)
        y_int = slope_rect * x_int + intercept_rect

        # Stripping operating line connects (x_w, x_w) to (x_int, y_int)
        slope_strip = (y_int - req.x_bottoms) / max(1e-6, x_int - req.x_bottoms)

        def operating_y(x_val: float) -> float:
            if x_val >= x_int:
                return slope_rect * x_val + intercept_rect
            return req.x_bottoms + slope_strip * (x_val - req.x_bottoms)

        # Step McCabe-Thiele stages from (x_D, x_D) down to x <= x_W
        staircase: List[McCabePoint] = [McCabePoint(x=round(req.x_distillate, 4), y=round(req.x_distillate, 4))]
        curr_y = req.x_distillate
        stages = 0
        feed_stage = 1
        feed_crossed = False

        for _ in range(60):
            stages += 1
            x_eq = self._equilibrium_x_from_y(
                c1, c2, curr_y, req.pressure_mmhg, preset.margules_a12, preset.margules_a21
            )
            staircase.append(McCabePoint(x=round(x_eq, 4), y=round(curr_y, 4)))
            if not feed_crossed and x_eq <= x_int:
                feed_stage = stages
                feed_crossed = True
            if x_eq <= req.x_bottoms:
                staircase.append(McCabePoint(x=round(x_eq, 4), y=round(x_eq, 4)))
                break
            curr_y = operating_y(x_eq)
            staircase.append(McCabePoint(x=round(x_eq, 4), y=round(curr_y, 4)))

        d_over_f = (req.z_feed - req.x_bottoms) / (req.x_distillate - req.x_bottoms)
        actual_stages = max(1, math.ceil(stages / req.murphree_efficiency))

        return DistillationDesignResponse(
            preset_id=preset.id,
            mixture_name=preset.name,
            light_key_name=c1.name,
            heavy_key_name=c2.name,
            pressure_mmhg=req.pressure_mmhg,
            avg_relative_volatility=round(avg_alpha, 3),
            r_min_pinch=round(r_min, 3),
            actual_reflux_ratio=round(r_actual, 3),
            theoretical_stages=stages,
            actual_stages_murphree=actual_stages,
            optimal_feed_stage=feed_stage,
            distillate_fraction_d_over_f=round(d_over_f, 4),
            vle_curve=vle_curve,
            stage_staircase=staircase,
            rectifying_line=[
                McCabePoint(x=round(x_int, 4), y=round(y_int, 4)),
                McCabePoint(x=round(req.x_distillate, 4), y=round(req.x_distillate, 4)),
            ],
            stripping_line=[
                McCabePoint(x=round(req.x_bottoms, 4), y=round(req.x_bottoms, 4)),
                McCabePoint(x=round(x_int, 4), y=round(y_int, 4)),
            ],
            q_intersection=McCabePoint(x=round(x_int, 4), y=round(y_int, 4)),
        )
