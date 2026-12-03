import type { FlotationRequest, FlotationResponse } from '../types/flotation';

export async function simulateFlotation(req: FlotationRequest): Promise<FlotationResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/flotation/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as FlotationResponse;
    }
  } catch {
    // Fallback to deterministic local CSTR flotation bank model
  }

  const kTau = req.rate_constant_min_inv * req.residence_time_min;
  const singleRec = req.max_recovery_fraction * (kTau / (1 + kTau));
  const bankRec =
    req.max_recovery_fraction * (1 - Math.pow(1 + kTau, -req.num_cells_in_series));
  const tailingsGrade = req.feed_grade_pct * (1 - bankRec);
  const enrichment = bankRec / 0.08;

  return {
    bank_recovery_fraction: Number(bankRec.toFixed(4)),
    single_cell_recovery: Number(singleRec.toFixed(4)),
    tailings_grade_pct: Number(tailingsGrade.toFixed(3)),
    enrichment_ratio: Number(enrichment.toFixed(2)),
  };
}
