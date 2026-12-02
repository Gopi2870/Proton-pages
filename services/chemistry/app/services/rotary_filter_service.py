import math
from services.chemistry.app.models.rotary_filter import RotaryFilterRequest, RotaryFilterResponse


class RotaryFilterService:
    @staticmethod
    def simulate(req: RotaryFilterRequest) -> RotaryFilterResponse:
        # Constant-pressure rotary vacuum drum filtration (neglecting medium resistance R_m):
        # V_cycle = A * sqrt((2 * dP * f * t_c) / (mu * alpha * c))
        dp_pa = req.pressure_drop_kpa * 1000.0
        denom = req.viscosity_pa_s * req.cake_resistance_m_kg * req.slurry_conc_kg_m3
        v_cycle = req.drum_area_m2 * math.sqrt((2.0 * dp_pa * req.submergence_fraction * req.cycle_time_s) / denom)
        flow_m3_h = (v_cycle / req.cycle_time_s) * 3600.0
        cake_kg_h = flow_m3_h * req.slurry_conc_kg_m3
        # Approximate cake thickness assuming cake bulk density ~ 1200 kg/m^3
        cake_mass_cycle = v_cycle * req.slurry_conc_kg_m3
        thickness_mm = ((cake_mass_cycle / 1200.0) / req.drum_area_m2) * 1000.0

        return RotaryFilterResponse(
            filtrate_volume_per_cycle_m3=round(v_cycle, 3),
            filtrate_flow_rate_m3_h=round(flow_m3_h, 2),
            cake_production_kg_h=round(cake_kg_h, 2),
            cake_thickness_mm=round(thickness_mm, 2),
        )
