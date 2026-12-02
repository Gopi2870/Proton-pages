from typing import List

from app.models.gas_compressor import (
    CompressorStagePoint,
    GasCompressorRequest,
    GasCompressorResponse,
)


class GasCompressorService:
    """Scientific engine for Isentropic & Multistage Gas Compression."""

    R_KJ_MOL_K = 0.00831446

    @classmethod
    def simulate(cls, req: GasCompressorRequest) -> GasCompressorResponse:
        p1 = req.suction_pressure_bar
        p2 = max(p1 + 0.1, req.discharge_pressure_bar)
        t1_k = req.suction_temp_c + 273.15
        k = req.heat_capacity_ratio_k
        exp = (k - 1.0) / k

        r_total = p2 / p1
        r_stage = r_total ** (1.0 / req.num_stages)

        # Single-stage actual power (kW)
        w_single_s = (k / (k - 1.0)) * cls.R_KJ_MOL_K * t1_k * ((r_total ** exp) - 1.0)
        p_single_kw = (req.molar_flow_mol_s * w_single_s) / req.isentropic_efficiency

        # Multistage with intercooling back to T1
        stages: List[CompressorStagePoint] = []
        p_curr = p1
        total_multi_kw = 0.0
        t_out_c = req.suction_temp_c

        for s in range(1, req.num_stages + 1):
            p_next = p_curr * r_stage
            t_out_s_k = t1_k * (r_stage ** exp)
            t_out_act_k = t1_k + (t_out_s_k - t1_k) / req.isentropic_efficiency
            t_out_c = t_out_act_k - 273.15
            w_s = (k / (k - 1.0)) * cls.R_KJ_MOL_K * t1_k * ((r_stage ** exp) - 1.0)
            p_stage_kw = (req.molar_flow_mol_s * w_s) / req.isentropic_efficiency
            total_multi_kw += p_stage_kw
            stages.append(
                CompressorStagePoint(
                    stage=s,
                    inlet_p_bar=round(p_curr, 3),
                    outlet_p_bar=round(p_next, 3),
                    outlet_temp_c=round(t_out_c, 2),
                    stage_power_kw=round(p_stage_kw, 3),
                )
            )
            p_curr = p_next

        savings_pct = ((p_single_kw - total_multi_kw) / p_single_kw) * 100.0 if p_single_kw > 0 else 0.0

        return GasCompressorResponse(
            compression_ratio_total=round(r_total, 3),
            stage_ratio=round(r_stage, 3),
            single_stage_power_kw=round(p_single_kw, 3),
            multistage_power_kw=round(total_multi_kw, 3),
            power_savings_pct=round(savings_pct, 2),
            discharge_temp_c=round(t_out_c, 2),
            stages=stages,
        )
