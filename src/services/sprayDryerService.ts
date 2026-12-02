import type { SprayDryerRequest, SprayDryerResponse } from '../types/sprayDryer';

export function simulateSprayDryerFallback(req: SprayDryerRequest): SprayDryerResponse {
  const powderKgH = req.feed_rate_kg_h * req.feed_solids_frac;
  const evapKgH = req.feed_rate_kg_h - powderKgH;
  const tIn = req.inlet_air_temp_c;
  const tOut = Math.min(tIn - 10.0, req.outlet_air_temp_c);
  const etaTh = ((tIn - tOut) / Math.max(1.0, tIn - 25.0)) * 100.0;
  const airKgH = (evapKgH * 2257.0) / (1.005 * (tIn - tOut));
  const tEvapS = (req.droplet_diameter_um * req.droplet_diameter_um) / Math.max(100.0, 120.0 * (tIn - 40.0));

  return {
    evaporation_rate_kg_h: Number(evapKgH.toFixed(2)),
    powder_rate_kg_h: Number(powderKgH.toFixed(2)),
    thermal_efficiency_pct: Number(etaTh.toFixed(2)),
    droplet_evap_time_s: Number(tEvapS.toFixed(3)),
    required_air_flow_kg_h: Number(airKgH.toFixed(1)),
  };
}

export const sprayDryerService = {
  async simulate(req: SprayDryerRequest): Promise<SprayDryerResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/spray-dryer/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as SprayDryerResponse;
    } catch {
      return simulateSprayDryerFallback(req);
    }
  },
};
