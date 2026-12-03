from services.chemistry.app.models.compressor import CompressorRequest, CompressorResponse


class CompressorService:
    @staticmethod
    def simulate(req: CompressorRequest) -> CompressorResponse:
        # Ideal-gas isentropic compression:
        # T2s = T1 * (P2 / P1)^((k - 1) / k)
        t1_k = req.suction_temp_c + 273.15
        pr = req.discharge_pressure_bar / req.suction_pressure_bar
        k = req.gamma_cp_cv
        exponent = (k - 1.0) / k

        t2s_k = t1_k * (pr ** exponent)
        t2_k = t1_k + (t2s_k - t1_k) / req.isentropic_efficiency

        # W_dot = n_dot * (k / (k - 1)) * R * (T2 - T1)
        r_kj_kmol_k = 8.31446
        n_dot_kmol_s = req.molar_flow_kmol_h / 3600.0
        cp_molar = (k / (k - 1.0)) * r_kj_kmol_k
        power_kw = n_dot_kmol_s * cp_molar * (t2_k - t1_k)

        return CompressorResponse(
            compression_ratio=round(pr, 2),
            isentropic_outlet_temp_c=round(t2s_k - 273.15, 1),
            actual_outlet_temp_c=round(t2_k - 273.15, 1),
            shaft_power_kw=round(power_kw, 2),
        )
