from services.chemistry.app.models.flotation import FlotationRequest, FlotationResponse


class FlotationService:
    @staticmethod
    def simulate(req: FlotationRequest) -> FlotationResponse:
        # CSTR bank first-order flotation model:
        # R_N = R_inf * [1 - (1 + k * tau)^(-N)]
        k_tau = req.rate_constant_min_inv * req.residence_time_min
        single_rec = req.max_recovery_fraction * (k_tau / (1.0 + k_tau))
        bank_rec = req.max_recovery_fraction * (1.0 - ((1.0 + k_tau) ** (-req.num_cells_in_series)))
        tailings_grade = req.feed_grade_pct * (1.0 - bank_rec)
        # Approximate enrichment ratio assuming ~8% mass pull
        enrichment = bank_rec / 0.08

        return FlotationResponse(
            bank_recovery_fraction=round(bank_rec, 4),
            single_cell_recovery=round(single_rec, 4),
            tailings_grade_pct=round(tailings_grade, 3),
            enrichment_ratio=round(enrichment, 2),
        )
