import type { ControlValveRequest, ControlValveResponse } from '../types/controlValve';

export async function simulateControlValve(
  req: ControlValveRequest
): Promise<ControlValveResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/control-valve/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as ControlValveResponse;
    }
  } catch {
    // Fallback to deterministic local ISA/IEC valve sizing model
  }

  const kv = req.flow_rate_m3_h * Math.sqrt(req.specific_gravity / req.pressure_drop_bar);
  const cv = 1.156 * kv;
  const x = req.valve_opening_pct / 100;
  const eqPct = Math.pow(req.rangeability_r, x - 1);

  return {
    required_cv_gpm: Number(cv.toFixed(2)),
    required_kv_m3_h: Number(kv.toFixed(2)),
    equal_pct_flow_fraction: Number(eqPct.toFixed(4)),
    linear_flow_fraction: Number(x.toFixed(4)),
  };
}
