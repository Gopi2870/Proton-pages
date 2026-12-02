import type {
  CompressorStagePoint,
  GasCompressorRequest,
  GasCompressorResponse,
} from '../types/gasCompressor';

const R_KJ_MOL_K = 0.00831446;

export function simulateGasCompressorFallback(req: GasCompressorRequest): GasCompressorResponse {
  const p1 = req.suction_pressure_bar;
  const p2 = Math.max(p1 + 0.1, req.discharge_pressure_bar);
  const t1K = req.suction_temp_c + 273.15;
  const k = req.heat_capacity_ratio_k;
  const exp = (k - 1.0) / k;

  const rTotal = p2 / p1;
  const rStage = Math.pow(rTotal, 1.0 / req.num_stages);

  const wSingleS = (k / (k - 1.0)) * R_KJ_MOL_K * t1K * (Math.pow(rTotal, exp) - 1.0);
  const pSingleKw = (req.molar_flow_mol_s * wSingleS) / req.isentropic_efficiency;

  const stages: CompressorStagePoint[] = [];
  let pCurr = p1;
  let totalMultiKw = 0.0;
  let tOutC = req.suction_temp_c;

  for (let s = 1; s <= req.num_stages; s += 1) {
    const pNext = pCurr * rStage;
    const tOutSK = t1K * Math.pow(rStage, exp);
    const tOutActK = t1K + (tOutSK - t1K) / req.isentropic_efficiency;
    tOutC = tOutActK - 273.15;
    const wS = (k / (k - 1.0)) * R_KJ_MOL_K * t1K * (Math.pow(rStage, exp) - 1.0);
    const pStageKw = (req.molar_flow_mol_s * wS) / req.isentropic_efficiency;
    totalMultiKw += pStageKw;
    stages.push({
      stage: s,
      inlet_p_bar: Number(pCurr.toFixed(3)),
      outlet_p_bar: Number(pNext.toFixed(3)),
      outlet_temp_c: Number(tOutC.toFixed(2)),
      stage_power_kw: Number(pStageKw.toFixed(3)),
    });
    pCurr = pNext;
  }

  const savingsPct = pSingleKw > 0 ? ((pSingleKw - totalMultiKw) / pSingleKw) * 100.0 : 0.0;

  return {
    compression_ratio_total: Number(rTotal.toFixed(3)),
    stage_ratio: Number(rStage.toFixed(3)),
    single_stage_power_kw: Number(pSingleKw.toFixed(3)),
    multistage_power_kw: Number(totalMultiKw.toFixed(3)),
    power_savings_pct: Number(savingsPct.toFixed(2)),
    discharge_temp_c: Number(tOutC.toFixed(2)),
    stages,
  };
}

export const gasCompressorService = {
  async simulate(req: GasCompressorRequest): Promise<GasCompressorResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/gas-compressor/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as GasCompressorResponse;
    } catch {
      return simulateGasCompressorFallback(req);
    }
  },
};
