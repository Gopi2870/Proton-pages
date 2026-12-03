from services.chemistry.app.models.baghouse import BaghouseRequest, BaghouseResponse


class BaghouseService:
    @staticmethod
    def simulate(req: BaghouseRequest) -> BaghouseResponse:
        # Air-to-cloth ratio V_f = Q / A (m/min)
        v_f = req.gas_flow_m3_min / req.filter_cloth_area_m2
        # Dust cake areal loading W = C_i * V_f * t_c (g/m^2)
        w_cake = req.dust_loading_g_m3 * v_f * req.cycle_time_min
        # Cake pressure drop dP_cake = K2 * V_f * W / 1000 (scaled to Pa)
        dp_cake_pa = (req.specific_cake_resistance_k2 * v_f * w_cake) / 1000.0
        # Clean cloth baseline pressure drop ~ 250 Pa
        dp_total_pa = 250.0 + dp_cake_pa

        return BaghouseResponse(
            air_to_cloth_ratio_m_min=round(v_f, 2),
            cake_areal_density_g_m2=round(w_cake, 1),
            cake_pressure_drop_pa=round(dp_cake_pa, 1),
            total_pressure_drop_pa=round(dp_total_pa, 1),
        )
