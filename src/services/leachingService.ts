import type { LeachingRequest, LeachingResponse } from '../types/leaching';

export async function simulateLeaching(req: LeachingRequest): Promise<LeachingResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/leaching/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as LeachingResponse;
    }
  } catch {
    // Fallback to deterministic local shrinking-core model
  }

  const rM = req.particle_radius_mm / 1000;
  const tauS =
    (req.solid_density_mol_m3 * rM * rM) /
    (6 * req.stoich_coeff_b * req.effective_diffusivity_m2_s * req.reactant_conc_mol_m3);
  const tauMin = tauS / 60;
  const tRatio = Math.min(1, req.reaction_time_min / Math.max(tauMin, 1e-9));

  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = 0.5 * (lo + hi);
    const fMid = 1 - 3 * mid * mid + 2 * mid * mid * mid;
    if (fMid > tRatio) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const u = 0.5 * (lo + hi);
  const xB = 1 - u * u * u;
  const rCoreMm = req.particle_radius_mm * u;
  const ashMm = req.particle_radius_mm - rCoreMm;

  return {
    tau_complete_min: Number(tauMin.toFixed(2)),
    conversion_fraction: Number(xB.toFixed(4)),
    unreacted_core_radius_mm: Number(rCoreMm.toFixed(3)),
    ash_layer_thickness_mm: Number(ashMm.toFixed(3)),
  };
}
