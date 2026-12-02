import type {
  FluxCurvePoint,
  SedimentationRequest,
  SedimentationResponse,
} from '../types/sedimentation';

export function simulateSedimentationFallback(
  req: SedimentationRequest
): SedimentationResponse {
  const c0 = req.feed_conc_kg_m3;
  const cu = Math.max(c0 + 10.0, req.underflow_conc_kg_m3);
  const q0 = req.feed_flow_m3_h;
  const solidsRate = q0 * c0;

  const vSettle = (c: number) => {
    const phi = Math.min(0.65, c / req.solid_density_kg_m3);
    return req.stokes_velocity_m_h * Math.pow(1.0 - phi, req.richardson_zaki_n);
  };

  let maxArea = 0;
  let limitingFlux = 1e9;
  const curve: FluxCurvePoint[] = [];
  const steps = 12;

  for (let i = 1; i <= steps; i += 1) {
    const cI = c0 + ((cu - c0) * i) / (steps + 1);
    const vI = vSettle(cI);
    const fluxI = cI * vI;
    const areaI = (solidsRate * (1.0 / cI - 1.0 / cu)) / Math.max(vI, 1e-6);
    if (areaI > maxArea) {
      maxArea = areaI;
      limitingFlux = fluxI;
    }
    curve.push({
      conc_kg_m3: Number(cI.toFixed(2)),
      settling_vel_m_h: Number(vI.toFixed(3)),
      solid_flux_kg_m2_h: Number(fluxI.toFixed(2)),
    });
  }

  const diam = Math.sqrt((4.0 * maxArea) / Math.PI);
  const qUnder = solidsRate / cu;
  const qOver = Math.max(0.0, q0 - qUnder);

  return {
    required_thickener_area_m2: Number(maxArea.toFixed(2)),
    thickener_diameter_m: Number(diam.toFixed(2)),
    limiting_flux_kg_m2_h: Number(limitingFlux.toFixed(2)),
    overflow_rate_m3_h: Number(qOver.toFixed(2)),
    underflow_rate_m3_h: Number(qUnder.toFixed(2)),
    curve,
  };
}

export const sedimentationService = {
  async simulate(req: SedimentationRequest): Promise<SedimentationResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/sedimentation/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as SedimentationResponse;
    } catch {
      return simulateSedimentationFallback(req);
    }
  },
};
