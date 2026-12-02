from typing import List

from app.models.liquid_extraction import (
    ExtractionStagePoint,
    LiquidExtractionRequest,
    LiquidExtractionResponse,
)


class LiquidExtractionService:
    """Scientific engine for Counter-Current Liquid-Liquid Extraction (Kremser Equation)."""

    @classmethod
    def simulate(cls, req: LiquidExtractionRequest) -> LiquidExtractionResponse:
        f = req.feed_flow_kg_s
        s = req.solvent_flow_kg_s
        m = req.distribution_coeff_m
        x0 = req.feed_solute_mass_frac
        y_np1 = req.solvent_inlet_mass_frac
        n = req.num_stages

        e = (m * s) / f
        if abs(e - 1.0) < 1e-6:
            f_unext = 1.0 / (n + 1.0)
        else:
            f_unext = (e - 1.0) / ((e ** (n + 1)) - 1.0)

        x_star = y_np1 / m
        x_n = x_star + (x0 - x_star) * f_unext
        recovery_pct = ((x0 - x_n) / x0) * 100.0 if x0 > 0 else 0.0
        y_1 = y_np1 + (f / s) * (x0 - x_n)

        # Stage-by-stage profile from stage 1 to stage N
        profile: List[ExtractionStagePoint] = []
        for i in range(1, n + 1):
            if abs(e - 1.0) < 1e-6:
                rem = (n + 1.0 - i) / (n + 1.0)
            else:
                rem = ((e ** (n + 1 - i)) - 1.0) / ((e ** (n + 1)) - 1.0)
            x_i = x_star + (x0 - x_star) * (1.0 - (1.0 - f_unext) * (1.0 - rem))
            y_i = m * x_i
            profile.append(
                ExtractionStagePoint(
                    stage=i,
                    raffinate_x=round(x_i, 5),
                    extract_y=round(y_i, 5),
                )
            )

        return LiquidExtractionResponse(
            extraction_factor_e=round(e, 4),
            fraction_unextracted=round(f_unext, 5),
            solute_recovery_pct=round(recovery_pct, 2),
            final_raffinate_x=round(x_n, 5),
            final_extract_y=round(y_1, 5),
            stage_profile=profile,
        )
