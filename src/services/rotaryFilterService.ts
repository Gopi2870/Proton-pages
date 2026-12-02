import type { RotaryFilterRequest, RotaryFilterResponse } from '../types/rotaryFilter';

export async function simulateRotaryFilter(
  req: RotaryFilterRequest
): Promise<RotaryFilterResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/rotary-filter/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as RotaryFilterResponse;
    }
  } catch {
    // Fallback to deterministic local rotary drum filter model
  }

  const dpPa = req.pressure_drop_kpa * 1000;
  const denom = req.viscosity_pa_s * req.cake_resistance_m_kg * req.slurry_conc_kg_m3;
  const vCycle =
    req.drum_area_m2 *
    Math.sqrt((2 * dpPa * req.submergence_fraction * req.cycle_time_s) / denom);
  const flowM3H = (vCycle / req.cycle_time_s) * 3600;
  const cakeKgH = flowM3H * req.slurry_conc_kg_m3;
  const cakeMassCycle = vCycle * req.slurry_conc_kg_m3;
  const thicknessMm = ((cakeMassCycle / 1200) / req.drum_area_m2) * 1000;

  return {
    filtrate_volume_per_cycle_m3: Number(vCycle.toFixed(3)),
    filtrate_flow_rate_m3_h: Number(flowM3H.toFixed(2)),
    cake_production_kg_h: Number(cakeKgH.toFixed(2)),
    cake_thickness_mm: Number(thicknessMm.toFixed(2)),
  };
}
