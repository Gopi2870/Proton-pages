from services.chemistry.app.models.msmpr import MsmprRequest, MsmprResponse


class MsmprService:
    @staticmethod
    def simulate(req: MsmprRequest) -> MsmprResponse:
        # MSMPR population balance:
        # Dominant crystal size L_D = 3 * G * tau
        # Mean crystal size L_avg = 4 * G * tau (mass-weighted)
        g_tau_um = req.growth_rate_um_min * req.residence_time_min
        l_dom_um = 3.0 * g_tau_um
        l_mean_um = 4.0 * g_tau_um

        g_m_min = req.growth_rate_um_min * 1e-6
        n0 = req.nucleation_rate_num_m3_min / g_m_min
        # Magma density M_T = 6 * k_v * rho_c * n0 * (G * tau)^4
        g_tau_m = g_tau_um * 1e-6
        magma_kg_m3 = 6.0 * req.shape_factor_kv * req.crystal_density_kg_m3 * n0 * (g_tau_m ** 4)

        return MsmprResponse(
            dominant_crystal_size_um=round(l_dom_um, 1),
            mean_crystal_size_um=round(l_mean_um, 1),
            magma_density_kg_m3=round(magma_kg_m3, 2),
            nuclei_density_n0_num_m4=round(n0, 2),
        )
