import math
from typing import List

from app.models.batch_crystallization import (
    BatchCrystallizationRequest,
    BatchCrystallizationResponse,
    CrystallizationTimePoint,
)


class BatchCrystallizationService:
    """Moment-based Population Balance Equation (PBE) solver for batch cooling crystallization."""

    @staticmethod
    def solubility_kg_m3(temp_c: float) -> float:
        """Exponential solubility curve C*(T) in kg/m^3."""
        return 85.0 * math.exp(0.022 * temp_c)

    @staticmethod
    def temperature_at(t_frac: float, t0: float, tf: float, profile: str) -> float:
        if profile == "linear":
            return t0 - (t0 - tf) * t_frac
        if profile == "natural":
            return tf + (t0 - tf) * math.exp(-3.0 * t_frac)
        # Default: cubic controlled cooling
        return t0 - (t0 - tf) * (t_frac ** 3)

    @classmethod
    def simulate(cls, req: BatchCrystallizationRequest) -> BatchCrystallizationResponse:
        steps = 60
        total_sec = req.batch_time_min * 60.0
        dt = total_sec / steps

        # Initialize moments from seed crystals
        if req.seed_mass_kg_m3 > 0:
            v_seed = req.shape_factor_kv * (req.seed_size_m ** 3)
            mu0 = req.seed_mass_kg_m3 / (req.crystal_density_kg_m3 * v_seed)
            mu1 = mu0 * req.seed_size_m
            mu2 = mu0 * (req.seed_size_m ** 2)
            mu3 = mu0 * (req.seed_size_m ** 3)
        else:
            mu0 = mu1 = mu2 = mu3 = 0.0

        conc = req.initial_conc_kg_m3
        max_sigma = 0.0
        trajectory: List[CrystallizationTimePoint] = []

        for i in range(steps + 1):
            t_sec = i * dt
            t_frac = i / steps
            temp = cls.temperature_at(t_frac, req.initial_temp_c, req.final_temp_c, req.cooling_profile)
            c_star = cls.solubility_kg_m3(temp)
            sigma = max(0.0, (conc - c_star) / c_star)
            if sigma > max_sigma:
                max_sigma = sigma

            mean_um = (mu3 / mu2) * 1e6 if mu2 > 1e-12 else req.seed_size_m * 1e6

            if i % 3 == 0 or i == steps:
                trajectory.append(
                    CrystallizationTimePoint(
                        time_min=round(t_sec / 60.0, 2),
                        temp_c=round(temp, 2),
                        conc_kg_m3=round(conc, 3),
                        solubility_kg_m3=round(c_star, 3),
                        supersaturation_sigma=round(sigma, 4),
                        mean_size_um=round(mean_um, 2),
                    )
                )

            if i < steps and sigma > 0.0:
                b_rate = req.nucleation_kb * (sigma ** req.nucleation_order_b)
                g_rate = req.growth_kg_m_s * (sigma ** req.growth_order_g)

                dmu0 = b_rate * dt
                dmu1 = g_rate * mu0 * dt
                dmu2 = 2.0 * g_rate * mu1 * dt
                dmu3 = 3.0 * g_rate * mu2 * dt
                dc = -3.0 * req.crystal_density_kg_m3 * req.shape_factor_kv * g_rate * mu2 * dt

                mu0 += dmu0
                mu1 += dmu1
                mu2 += dmu2
                mu3 += dmu3
                conc = max(c_star, conc + dc)

        final_c_star = cls.solubility_kg_m3(req.final_temp_c)
        deposited = max(0.0, req.initial_conc_kg_m3 - conc)
        yield_pct = (deposited / req.initial_conc_kg_m3) * 100.0
        final_mean_um = (mu3 / mu2) * 1e6 if mu2 > 1e-12 else req.seed_size_m * 1e6

        return BatchCrystallizationResponse(
            cooling_profile=req.cooling_profile,
            final_conc_kg_m3=round(conc, 3),
            final_solubility_kg_m3=round(final_c_star, 3),
            crystal_yield_pct=round(yield_pct, 2),
            mean_crystal_size_um=round(final_mean_um, 2),
            final_nuclei_count_per_m3=round(mu0, 2),
            max_supersaturation_sigma=round(max_sigma, 4),
            trajectory=trajectory,
        )
