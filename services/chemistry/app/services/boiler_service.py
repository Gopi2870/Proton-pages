from services.chemistry.app.models.boiler import BoilerRequest, BoilerResponse


class BoilerService:
    @staticmethod
    def simulate(req: BoilerRequest) -> BoilerResponse:
        # ASME PTC 4 direct boiler efficiency:
        # eta = [m_s * (h_g - h_f)] / (m_f * HHV)
        m_s_kg_s = (req.steam_flow_tph * 1000.0) / 3600.0
        m_f_kg_s = req.fuel_flow_kg_h / 3600.0

        q_out_mw = (m_s_kg_s * (req.steam_enthalpy_kj_kg - req.feedwater_enthalpy_kj_kg)) / 1000.0
        q_in_mw = (m_f_kg_s * req.fuel_hhv_kj_kg) / 1000.0
        eta_pct = min(99.0, (q_out_mw / max(q_in_mw, 1e-6)) * 100.0)
        evap_ratio = (req.steam_flow_tph * 1000.0) / req.fuel_flow_kg_h

        return BoilerResponse(
            thermal_efficiency_pct=round(eta_pct, 2),
            heat_output_mw=round(q_out_mw, 2),
            fuel_heat_input_mw=round(q_in_mw, 2),
            evaporation_ratio=round(evap_ratio, 2),
            total_heat_loss_pct=round(100.0 - eta_pct, 2),
        )
