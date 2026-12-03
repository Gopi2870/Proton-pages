import type { BoilerRequest, BoilerResponse } from '../types/boiler';

export async function simulateBoiler(req: BoilerRequest): Promise<BoilerResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/boiler/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as BoilerResponse;
    }
  } catch {
    // Fallback to deterministic local ASME PTC 4 boiler model
  }

  const mSKgS = (req.steam_flow_tph * 1000) / 3600;
  const mFKgS = req.fuel_flow_kg_h / 3600;
  const qOutMw = (mSKgS * (req.steam_enthalpy_kj_kg - req.feedwater_enthalpy_kj_kg)) / 1000;
  const qInMw = (mFKgS * req.fuel_hhv_kj_kg) / 1000;
  const etaPct = Math.min(99, (qOutMw / Math.max(qInMw, 1e-6)) * 100);
  const evapRatio = (req.steam_flow_tph * 1000) / req.fuel_flow_kg_h;

  return {
    thermal_efficiency_pct: Number(etaPct.toFixed(2)),
    heat_output_mw: Number(qOutMw.toFixed(2)),
    fuel_heat_input_mw: Number(qInMw.toFixed(2)),
    evaporation_ratio: Number(evapRatio.toFixed(2)),
    total_heat_loss_pct: Number((100 - etaPct).toFixed(2)),
  };
}
