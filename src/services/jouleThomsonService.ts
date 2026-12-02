import type { JouleThomsonRequest, JouleThomsonResponse, JtGas } from '../types/jouleThomson';

const GASES: Record<JtGas, [number, number]> = {
  nitrogen: [0.22, 621.0],
  methane: [0.43, 968.0],
  carbon_dioxide: [1.11, 1500.0],
  helium: [-0.06, 40.0],
};

export function simulateJouleThomsonFallback(req: JouleThomsonRequest): JouleThomsonResponse {
  const [muRef, tInvK] = GASES[req.gas];
  const tInK = req.inlet_temp_c + 273.15;
  const muJt = req.gas !== 'helium' ? muRef * ((tInvK - tInK) / Math.max(1.0, tInvK - 298.15)) : muRef;
  const dpBar = Math.max(0.0, req.inlet_pressure_bar - req.outlet_pressure_bar);
  const dt = -muJt * dpBar;
  const tOutC = req.inlet_temp_c + dt;

  return {
    gas: req.gas,
    mu_jt_k_bar: Number(muJt.toFixed(4)),
    inversion_temp_c: Number((tInvK - 273.15).toFixed(1)),
    outlet_temp_c: Number(tOutC.toFixed(2)),
    temp_change_c: Number(dt.toFixed(2)),
    effect: dt < 0 ? 'Cooling (mu_JT > 0)' : 'Heating (mu_JT < 0)',
  };
}

export const jouleThomsonService = {
  async simulate(req: JouleThomsonRequest): Promise<JouleThomsonResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/joule-thomson/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as JouleThomsonResponse;
    } catch {
      return simulateJouleThomsonFallback(req);
    }
  },
};
