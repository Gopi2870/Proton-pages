import type { AgitatorMixingRequest, AgitatorMixingResponse, MixingCurvePoint } from '../types/agitatorMixing';

function powerNumber(reI: number): number {
  if (reI < 10.0) return 70.0 / Math.max(reI, 0.1);
  if (reI < 10000.0) return 5.0 + 65.0 / Math.sqrt(reI);
  return 5.0;
}

export function simulateAgitatorMixingFallback(req: AgitatorMixingRequest): AgitatorMixingResponse {
  const d = req.impeller_diameter_m;
  const rho = req.fluid_density_kgm3;
  const mu = req.fluid_viscosity_pas;

  const calcAtRpm = (rpm: number) => {
    const nRps = rpm / 60.0;
    const reI = (rho * nRps * d * d) / mu;
    const npVal = powerNumber(reI);
    const pKw = (npVal * rho * Math.pow(nRps, 3) * Math.pow(d, 5)) / 1000.0;
    const qM3S = 0.75 * nRps * Math.pow(d, 3);
    return { reI, npVal, pKw, qM3S };
  };

  const main = calcAtRpm(req.impeller_speed_rpm);
  const curve: MixingCurvePoint[] = [];
  for (let i = 1; i <= 8; i += 1) {
    const rpmI = req.impeller_speed_rpm * (0.25 * i);
    const pt = calcAtRpm(rpmI);
    curve.push({
      speed_rpm: Number(rpmI.toFixed(1)),
      reynolds_impeller: Number(pt.reI.toFixed(1)),
      power_kw: Number(pt.pKw.toFixed(3)),
    });
  }

  return {
    reynolds_impeller: Number(main.reI.toFixed(1)),
    power_number_np: Number(main.npVal.toFixed(3)),
    shaft_power_kw: Number(main.pKw.toFixed(3)),
    power_per_volume_kw_m3: Number((main.pKw / req.tank_volume_m3).toFixed(3)),
    pumping_rate_m3_s: Number(main.qM3S.toFixed(4)),
    curve,
  };
}

export const agitatorMixingService = {
  async simulate(req: AgitatorMixingRequest): Promise<AgitatorMixingResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/agitator-mixing/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as AgitatorMixingResponse;
    } catch {
      return simulateAgitatorMixingFallback(req);
    }
  },
};
