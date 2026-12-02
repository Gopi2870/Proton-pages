from app.models.joule_thomson import JouleThomsonRequest, JouleThomsonResponse


class JouleThomsonService:
    """Scientific engine for Isenthalpic Joule-Thomson Valve Expansion."""

    # (mu_jt_at_298K_K_per_bar, inversion_temp_K)
    GASES = {
        "nitrogen": (0.22, 621.0),
        "methane": (0.43, 968.0),
        "carbon_dioxide": (1.11, 1500.0),
        "helium": (-0.06, 40.0),
    }

    @classmethod
    def simulate(cls, req: JouleThomsonRequest) -> JouleThomsonResponse:
        mu_ref, t_inv_k = cls.GASES[req.gas]
        t_in_k = req.inlet_temp_c + 273.15
        # Scale mu_JT with inversion temperature
        mu_jt = mu_ref * ((t_inv_k - t_in_k) / max(1.0, t_inv_k - 298.15)) if req.gas != "helium" else mu_ref
        dp_bar = max(0.0, req.inlet_pressure_bar - req.outlet_pressure_bar)
        dt = -mu_jt * dp_bar
        t_out_c = req.inlet_temp_c + dt
        effect = "Cooling (mu_JT > 0)" if dt < 0 else "Heating (mu_JT < 0)"

        return JouleThomsonResponse(
            gas=req.gas,
            mu_jt_k_bar=round(mu_jt, 4),
            inversion_temp_c=round(t_inv_k - 273.15, 1),
            outlet_temp_c=round(t_out_c, 2),
            temp_change_c=round(dt, 2),
            effect=effect,
        )
