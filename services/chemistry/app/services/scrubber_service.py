import math
from services.chemistry.app.models.scrubber import ScrubberRequest, ScrubberResponse


class ScrubberService:
    @staticmethod
    def simulate(req: ScrubberRequest) -> ScrubberResponse:
        # Calvert Venturi scrubber pressure drop: dP ~ rho_L * v_t^2 * (L/G_vol)
        # With L/G in L/m^3 (= 1e-3 m^3/m^3) and rho_L = 1000 kg/m^3:
        # dP (Pa) = v_t^2 * (L/G_L_m3)
        dp_pa = (req.throat_velocity_m_s ** 2) * req.liquid_to_gas_ratio_l_m3
        dp_kpa = dp_pa / 1000.0

        # Nukiyama-Tanasawa Sauter mean droplet diameter (um) simplified:
        d_drop_um = max(20.0, (5860.0 / req.throat_velocity_m_s) + 30.0 * (req.liquid_to_gas_ratio_l_m3 ** 1.5))

        # Semrau contact-power collection efficiency: eta = 1 - exp(-N_t), N_t ~ 0.8 * (d_p)^0.8 * (dP_kPa)^0.6
        n_t = 0.8 * (req.particle_diameter_um ** 0.8) * (dp_kpa ** 0.6)
        eff = 1.0 - math.exp(-n_t)
        penetration_pct = (1.0 - eff) * 100.0

        return ScrubberResponse(
            pressure_drop_kpa=round(dp_kpa, 2),
            collection_efficiency=round(eff, 4),
            outlet_penetration_pct=round(penetration_pct, 2),
            sauter_droplet_um=round(d_drop_um, 1),
        )
