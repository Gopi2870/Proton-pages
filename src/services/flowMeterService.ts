import type {
  FlowMeterCurvePoint,
  FlowMeterRequest,
  FlowMeterResponse,
} from '../types/flowMeter';

export function simulateFlowMeterFallback(req: FlowMeterRequest): FlowMeterResponse {
  const dPipe = req.pipe_diameter_m;
  const dThroat = Math.min(dPipe * 0.85, req.throat_diameter_m);
  const beta = dThroat / dPipe;
  const area0 = (Math.PI * dThroat * dThroat) / 4.0;

  const cd = req.meter_type === 'orifice' ? 0.61 : 0.98;
  const permLossPct =
    req.meter_type === 'orifice' ? (1.0 - Math.pow(beta, 1.9)) * 100.0 : 12.0;

  const flowAtDp = (dp: number) =>
    cd * area0 * Math.sqrt((2.0 * dp) / (req.fluid_density_kgm3 * (1.0 - Math.pow(beta, 4))));

  const qM3S = flowAtDp(req.pressure_drop_pa);
  const curve: FlowMeterCurvePoint[] = [];
  for (let i = 1; i <= 10; i += 1) {
    const dpI = req.pressure_drop_pa * (0.2 * i);
    curve.push({
      pressure_drop_kpa: Number((dpI / 1000.0).toFixed(2)),
      flow_l_s: Number((flowAtDp(dpI) * 1000.0).toFixed(3)),
    });
  }

  return {
    meter_type: req.meter_type,
    beta_ratio: Number(beta.toFixed(4)),
    discharge_coeff_cd: cd,
    volumetric_flow_m3_s: Number(qM3S.toFixed(5)),
    volumetric_flow_l_s: Number((qM3S * 1000.0).toFixed(3)),
    permanent_loss_pct: Number(permLossPct.toFixed(2)),
    curve,
  };
}

export const flowMeterService = {
  async simulate(req: FlowMeterRequest): Promise<FlowMeterResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/flow-meter/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as FlowMeterResponse;
    } catch {
      return simulateFlowMeterFallback(req);
    }
  },
};
