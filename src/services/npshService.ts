import type { NpshRequest, NpshResponse } from '../types/npsh';

export async function simulateNpsh(req: NpshRequest): Promise<NpshResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/npsh/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as NpshResponse;
    }
  } catch {
    // Fallback to deterministic local NPSHa model
  }

  const gamma = req.fluid_density_kg_m3 * 9.81;
  const pressureHeadM = ((req.suction_pressure_kpa - req.vapor_pressure_kpa) * 1000) / gamma;
  const npsha = pressureHeadM + req.static_suction_head_m - req.suction_friction_loss_m;
  const margin = npsha - req.npsh_required_m;
  const ratio = npsha / req.npsh_required_m;

  return {
    npsh_available_m: Number(npsha.toFixed(2)),
    cavitation_margin_m: Number(margin.toFixed(2)),
    is_cavitating: npsha < req.npsh_required_m,
    safety_ratio: Number(ratio.toFixed(2)),
  };
}
