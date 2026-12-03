import type { BallMillRequest, BallMillResponse } from '../types/ballMill';

export async function simulateBallMill(req: BallMillRequest): Promise<BallMillResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/ball-mill/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as BallMillResponse;
    }
  } catch {
    // Fallback to deterministic local Bond comminution model
  }

  const p80 = Math.min(req.product_p80_um, req.feed_p80_um - 1);
  const wSpec = 10 * req.bond_work_index_kwh_t * (1 / Math.sqrt(p80) - 1 / Math.sqrt(req.feed_p80_um));
  const shaftKw = wSpec * req.throughput_tph;
  const motorKw = shaftKw / req.mill_efficiency;
  const ratio = req.feed_p80_um / p80;

  return {
    specific_energy_kwh_t: Number(wSpec.toFixed(2)),
    shaft_power_kw: Number(shaftKw.toFixed(1)),
    motor_power_kw: Number(motorKw.toFixed(1)),
    reduction_ratio: Number(ratio.toFixed(1)),
  };
}
