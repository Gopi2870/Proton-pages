import math
from services.chemistry.app.models.batch_distillation import (
    BatchDistillationRequest,
    BatchDistillationResponse,
)


class BatchDistillationService:
    @staticmethod
    def simulate(req: BatchDistillationRequest) -> BatchDistillationResponse:
        x0 = req.initial_mole_fraction
        xw = min(req.final_mole_fraction, x0 - 0.005)
        alpha = req.relative_volatility

        # Rayleigh equation for constant relative volatility:
        # ln(W / W0) = [1 / (alpha - 1)] * ln((xw * (1 - x0)) / (x0 * (1 - xw))) + ln((1 - x0) / (1 - xw))
        term1 = (1.0 / (alpha - 1.0)) * math.log((xw * (1.0 - x0)) / (x0 * (1.0 - xw)))
        term2 = math.log((1.0 - x0) / (1.0 - xw))
        w_final = req.initial_charge_mol * math.exp(term1 + term2)
        d_total = max(1e-6, req.initial_charge_mol - w_final)

        # Overall component balance: W0 * x0 = W * xw + D * xD_avg
        xd_avg = (req.initial_charge_mol * x0 - w_final * xw) / d_total
        xd_avg = max(0.0, min(1.0, xd_avg))
        recovery = (d_total * xd_avg) / (req.initial_charge_mol * x0)
        y_final = (alpha * xw) / (1.0 + (alpha - 1.0) * xw)

        return BatchDistillationResponse(
            residue_moles=round(w_final, 2),
            distillate_moles=round(d_total, 2),
            avg_distillate_mole_fraction=round(xd_avg, 4),
            recovery_fraction=round(recovery, 4),
            vapor_mole_fraction_final=round(y_final, 4),
        )
