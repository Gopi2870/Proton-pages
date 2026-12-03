import type { EspRequest, EspResponse } from '../types/esp';

export async function simulateEsp(req: EspRequest): Promise<EspResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/esp/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as EspResponse;
    }
  } catch {
    // Fallback to deterministic local Deutsch-Anderson ESP model
  }

  const sca = req.collection_area_m2 / req.gas_flow_m3_s;
  const exponent = req.migration_velocity_m_s * sca;
  const eff = 1 - Math.exp(-exponent);

  return {
    specific_collection_area_s_m: Number(sca.toFixed(2)),
    collection_efficiency_pct: Number((eff * 100).toFixed(2)),
    outlet_penetration_pct: Number(((1 - eff) * 100).toFixed(2)),
    deutsch_exponent: Number(exponent.toFixed(3)),
  };
}
