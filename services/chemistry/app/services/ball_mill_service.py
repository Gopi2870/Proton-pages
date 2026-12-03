import math
from services.chemistry.app.models.ball_mill import BallMillRequest, BallMillResponse


class BallMillService:
    @staticmethod
    def simulate(req: BallMillRequest) -> BallMillResponse:
        # Bond's Third Law of Comminution:
        # W = 10 * W_i * (1 / sqrt(P80) - 1 / sqrt(F80))
        p80 = min(req.product_p80_um, req.feed_p80_um - 1.0)
        w_spec_kwh_t = 10.0 * req.bond_work_index_kwh_t * (
            (1.0 / math.sqrt(p80)) - (1.0 / math.sqrt(req.feed_p80_um))
        )
        shaft_kw = w_spec_kwh_t * req.throughput_tph
        motor_kw = shaft_kw / req.mill_efficiency
        ratio = req.feed_p80_um / p80

        return BallMillResponse(
            specific_energy_kwh_t=round(w_spec_kwh_t, 2),
            shaft_power_kw=round(shaft_kw, 1),
            motor_power_kw=round(motor_kw, 1),
            reduction_ratio=round(ratio, 1),
        )
