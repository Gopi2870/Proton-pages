import type {
  ExtractionStagePoint,
  LiquidExtractionRequest,
  LiquidExtractionResponse,
} from '../types/liquidExtraction';

export function simulateLiquidExtractionFallback(
  req: LiquidExtractionRequest
): LiquidExtractionResponse {
  const f = req.feed_flow_kg_s;
  const s = req.solvent_flow_kg_s;
  const m = req.distribution_coeff_m;
  const x0 = req.feed_solute_mass_frac;
  const yNp1 = req.solvent_inlet_mass_frac;
  const n = req.num_stages;

  const e = (m * s) / f;
  const fUnext =
    Math.abs(e - 1.0) < 1e-6 ? 1.0 / (n + 1.0) : (e - 1.0) / (Math.pow(e, n + 1) - 1.0);

  const xStar = yNp1 / m;
  const xN = xStar + (x0 - xStar) * fUnext;
  const recoveryPct = x0 > 0 ? ((x0 - xN) / x0) * 100.0 : 0.0;
  const y1 = yNp1 + (f / s) * (x0 - xN);

  const profile: ExtractionStagePoint[] = [];
  for (let i = 1; i <= n; i += 1) {
    const rem =
      Math.abs(e - 1.0) < 1e-6
        ? (n + 1.0 - i) / (n + 1.0)
        : (Math.pow(e, n + 1 - i) - 1.0) / (Math.pow(e, n + 1) - 1.0);
    const xI = xStar + (x0 - xStar) * (1.0 - (1.0 - fUnext) * (1.0 - rem));
    const yI = m * xI;
    profile.push({
      stage: i,
      raffinate_x: Number(xI.toFixed(5)),
      extract_y: Number(yI.toFixed(5)),
    });
  }

  return {
    extraction_factor_e: Number(e.toFixed(4)),
    fraction_unextracted: Number(fUnext.toFixed(5)),
    solute_recovery_pct: Number(recoveryPct.toFixed(2)),
    final_raffinate_x: Number(xN.toFixed(5)),
    final_extract_y: Number(y1.toFixed(5)),
    stage_profile: profile,
  };
}

export const liquidExtractionService = {
  async simulate(req: LiquidExtractionRequest): Promise<LiquidExtractionResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/liquid-extraction/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as LiquidExtractionResponse;
    } catch {
      return simulateLiquidExtractionFallback(req);
    }
  },
};
