import type { CentrifugalPumpRequest, CentrifugalPumpResponse } from '../types/centrifugalPump';

export async function simulateCentrifugalPump(
  req: CentrifugalPumpRequest
): Promise<CentrifugalPumpResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/centrifugal-pump/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as CentrifugalPumpResponse;
    }
  } catch {
    // Fallback to deterministic local Affinity Laws model
  }

  const ratio = req.target_speed_rpm / req.base_speed_rpm;
  const q2 = req.base_flow_m3_h * ratio;
  const h2 = req.base_head_m * ratio * ratio;
  const q2M3S = q2 / 3600;
  const pHydKw = (req.fluid_density_kg_m3 * 9.81 * q2M3S * h2) / 1000;
  const pBrakeKw = pHydKw / req.pump_efficiency;

  return {
    scaled_flow_m3_h: Number(q2.toFixed(2)),
    scaled_head_m: Number(h2.toFixed(2)),
    hydraulic_power_kw: Number(pHydKw.toFixed(2)),
    brake_power_kw: Number(pBrakeKw.toFixed(2)),
    speed_ratio: Number(ratio.toFixed(3)),
  };
}
