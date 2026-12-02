import type {
  BatchDistillationRequest,
  BatchDistillationResponse,
} from '../types/batchDistillation';

export async function simulateBatchDistillation(
  req: BatchDistillationRequest
): Promise<BatchDistillationResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/batch-distillation/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as BatchDistillationResponse;
    }
  } catch {
    // Fallback to deterministic local Rayleigh model
  }

  const x0 = req.initial_mole_fraction;
  const xw = Math.min(req.final_mole_fraction, x0 - 0.005);
  const alpha = req.relative_volatility;

  const term1 = (1 / (alpha - 1)) * Math.log((xw * (1 - x0)) / (x0 * (1 - xw)));
  const term2 = Math.log((1 - x0) / (1 - xw));
  const wFinal = req.initial_charge_mol * Math.exp(term1 + term2);
  const dTotal = Math.max(1e-6, req.initial_charge_mol - wFinal);
  const xdAvg = Math.max(0, Math.min(1, (req.initial_charge_mol * x0 - wFinal * xw) / dTotal));
  const recovery = (dTotal * xdAvg) / (req.initial_charge_mol * x0);
  const yFinal = (alpha * xw) / (1 + (alpha - 1) * xw);

  return {
    residue_moles: Number(wFinal.toFixed(2)),
    distillate_moles: Number(dTotal.toFixed(2)),
    avg_distillate_mole_fraction: Number(xdAvg.toFixed(4)),
    recovery_fraction: Number(recovery.toFixed(4)),
    vapor_mole_fraction_final: Number(yFinal.toFixed(4)),
  };
}
