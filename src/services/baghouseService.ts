import type { BaghouseRequest, BaghouseResponse } from '../types/baghouse';

export async function simulateBaghouse(req: BaghouseRequest): Promise<BaghouseResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/baghouse/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as BaghouseResponse;
    }
  } catch {
    // Fallback to deterministic local baghouse filtration model
  }

  const vF = req.gas_flow_m3_min / req.filter_cloth_area_m2;
  const wCake = req.dust_loading_g_m3 * vF * req.cycle_time_min;
  const dpCakePa = (req.specific_cake_resistance_k2 * vF * wCake) / 1000;
  const dpTotalPa = 250 + dpCakePa;

  return {
    air_to_cloth_ratio_m_min: Number(vF.toFixed(2)),
    cake_areal_density_g_m2: Number(wCake.toFixed(1)),
    cake_pressure_drop_pa: Number(dpCakePa.toFixed(1)),
    total_pressure_drop_pa: Number(dpTotalPa.toFixed(1)),
  };
}
