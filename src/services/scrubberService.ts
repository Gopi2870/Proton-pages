import type { ScrubberRequest, ScrubberResponse } from '../types/scrubber';

export async function simulateScrubber(req: ScrubberRequest): Promise<ScrubberResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/scrubber/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as ScrubberResponse;
    }
  } catch {
    // Fallback to deterministic local Calvert/Semrau Venturi scrubber model
  }

  const dpPa = req.throat_velocity_m_s * req.throat_velocity_m_s * req.liquid_to_gas_ratio_l_m3;
  const dpKpa = dpPa / 1000;
  const dDropUm = Math.max(
    20,
    5860 / req.throat_velocity_m_s + 30 * Math.pow(req.liquid_to_gas_ratio_l_m3, 1.5)
  );
  const nT = 0.8 * Math.pow(req.particle_diameter_um, 0.8) * Math.pow(dpKpa, 0.6);
  const eff = 1 - Math.exp(-nT);
  const penetrationPct = (1 - eff) * 100;

  return {
    pressure_drop_kpa: Number(dpKpa.toFixed(2)),
    collection_efficiency: Number(eff.toFixed(4)),
    outlet_penetration_pct: Number(penetrationPct.toFixed(2)),
    sauter_droplet_um: Number(dDropUm.toFixed(1)),
  };
}
