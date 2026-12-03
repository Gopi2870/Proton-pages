import type { FlareStackRequest, FlareStackResponse } from '../types/flareStack';

export async function simulateFlareStack(
  req: FlareStackRequest
): Promise<FlareStackResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/flare-stack/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as FlareStackResponse;
    }
  } catch {
    // Fallback to deterministic local API 521 radiation model
  }

  const qKw = req.gas_mass_flow_kg_s * req.gas_lhv_kj_kg;
  const qMw = qKw / 1000;
  const fluxKwM2 =
    (req.transmissivity_tau * req.radiant_fraction_f * qKw) /
    (4 * Math.PI * req.distance_from_flame_m * req.distance_from_flame_m);
  const limitKwM2 = 1.58;

  return {
    heat_release_mw: Number(qMw.toFixed(2)),
    heat_flux_kw_m2: Number(fluxKwM2.toFixed(3)),
    safe_for_continuous_work: fluxKwM2 <= limitKwM2,
    api521_limit_kw_m2: limitKwM2,
  };
}
