import type { BreakthroughPoint, IonExchangeRequest, IonExchangeResponse } from '../types/ionExchange';

export function simulateIonExchangeFallback(req: IonExchangeRequest): IonExchangeResponse {
  const totalEq = req.resin_capacity_eq_l * req.bed_volume_l;
  const eqRate = req.flow_rate_l_min * req.inlet_hardness_eq_l;
  const tStoich = totalEq / eqRate;
  const kTh = req.thomas_k_l_eq_min * req.inlet_hardness_eq_l;
  const t5pct = Math.max(0.0, tStoich - 2.944 / Math.max(kTh, 1e-6));
  const bvTreated = (t5pct * req.flow_rate_l_min) / req.bed_volume_l;

  const curve: BreakthroughPoint[] = [];
  for (let i = 0; i <= 12; i += 1) {
    const tI = (tStoich * 1.4 * i) / 12.0;
    const exponent = Math.max(-30.0, Math.min(30.0, kTh * (tStoich - tI)));
    curve.push({ time_min: Number(tI.toFixed(1)), c_over_c0: Number((1.0 / (1.0 + Math.exp(exponent))).toFixed(4)) });
  }

  return {
    stoichiometric_time_min: Number(tStoich.toFixed(1)),
    breakthrough_time_5pct_min: Number(t5pct.toFixed(1)),
    bed_volumes_treated: Number(bvTreated.toFixed(1)),
    curve,
  };
}

export const ionExchangeService = {
  async simulate(req: IonExchangeRequest): Promise<IonExchangeResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/ion-exchange/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as IonExchangeResponse;
    } catch {
      return simulateIonExchangeFallback(req);
    }
  },
};
