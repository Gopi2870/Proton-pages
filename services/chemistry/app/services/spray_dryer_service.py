from app.models.spray_dryer import SprayDryerRequest, SprayDryerResponse


class SprayDryerService:
    """Scientific engine for Spray Dryer & Droplet Evaporation."""

    LATENT_HEAT_KJ_KG = 2257.0
    CP_AIR_KJ_KG_K = 1.005

    @classmethod
    def simulate(cls, req: SprayDryerRequest) -> SprayDryerResponse:
        powder_kg_h = req.feed_rate_kg_h * req.feed_solids_frac
        evap_kg_h = req.feed_rate_kg_h - powder_kg_h
        t_in = req.inlet_air_temp_c
        t_out = min(t_in - 10.0, req.outlet_air_temp_c)

        eta_th = ((t_in - t_out) / max(1.0, t_in - 25.0)) * 100.0
        q_evap_kj_h = evap_kg_h * cls.LATENT_HEAT_KJ_KG
        air_kg_h = q_evap_kj_h / (cls.CP_AIR_KJ_KG_K * (t_in - t_out))

        # d^2-law droplet evaporation time ~ d0^2 / K_evap
        k_evap_um2_s = 120.0 * (t_in - 40.0)
        t_evap_s = (req.droplet_diameter_um ** 2) / max(100.0, k_evap_um2_s)

        return SprayDryerResponse(
            evaporation_rate_kg_h=round(evap_kg_h, 2),
            powder_rate_kg_h=round(powder_kg_h, 2),
            thermal_efficiency_pct=round(eta_th, 2),
            droplet_evap_time_s=round(t_evap_s, 3),
            required_air_flow_kg_h=round(air_kg_h, 1),
        )
