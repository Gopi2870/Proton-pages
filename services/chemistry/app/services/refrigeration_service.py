from services.chemistry.app.models.refrigeration import (
    RefrigerationRequest,
    RefrigerationResponse,
)


class RefrigerationService:
    @staticmethod
    def simulate(req: RefrigerationRequest) -> RefrigerationResponse:
        t_l_k = req.evaporator_temp_c + 273.15
        t_h_k = max(req.condenser_temp_c + 273.15, t_l_k + 5.0)
        cop_carnot = t_l_k / (t_h_k - t_l_k)
        cop_actual = cop_carnot * req.carnot_fraction
        w_comp_kw = req.cooling_load_kw / cop_actual
        q_cond_kw = req.cooling_load_kw + w_comp_kw
        tons = req.cooling_load_kw / 3.517

        return RefrigerationResponse(
            carnot_cop=round(cop_carnot, 2),
            actual_cop=round(cop_actual, 2),
            compressor_power_kw=round(w_comp_kw, 2),
            condenser_heat_rejection_kw=round(q_cond_kw, 2),
            tons_of_refrigeration=round(tons, 2),
        )
