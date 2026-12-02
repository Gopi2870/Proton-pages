import type {
  RankineCurvePoint,
  RankineCycleRequest,
  RankineCycleResponse,
} from '../types/rankineCycle';

export function simulateRankineCycleFallback(req: RankineCycleRequest): RankineCycleResponse {
  const calcAtP = (pBar: number) => {
    const tCondC = 45.8 + 15.0 * Math.log(req.condenser_pressure_bar / 0.1);
    const h1 = 4.184 * tCondC;
    const wP = (0.00101 * (pBar - req.condenser_pressure_bar) * 100.0) / req.pump_efficiency;
    const h2 = h1 + wP;
    const h3 = 2501.0 + 2.05 * req.turbine_inlet_temp_c - 1.8 * pBar;
    const pr = pBar / req.condenser_pressure_bar;
    const wTS =
      280.0 * Math.log(Math.max(1.1, pr)) * (1.0 + 0.0006 * (req.turbine_inlet_temp_c - 400.0));
    const wT = wTS * req.turbine_efficiency;
    const qIn = Math.max(500.0, h3 - h2);
    const wNet = Math.max(10.0, wT - wP);
    const etaTh = (wNet / qIn) * 100.0;
    const bwr = (wP / Math.max(1.0, wT)) * 100.0;
    return { wNet, qIn, etaTh, bwr };
  };

  const main = calcAtP(req.boiler_pressure_bar);
  const netMw = (req.steam_mass_flow_kg_s * main.wNet) / 1000.0;
  const qMw = (req.steam_mass_flow_kg_s * main.qIn) / 1000.0;
  const ssc = 3600.0 / main.wNet;

  const curve: RankineCurvePoint[] = [20, 40, 60, 80, 100, 120, 150, 180].map((pI) => {
    const pt = calcAtP(pI);
    return {
      boiler_pressure_bar: pI,
      thermal_efficiency_pct: Number(pt.etaTh.toFixed(2)),
      net_power_mw: Number(((req.steam_mass_flow_kg_s * pt.wNet) / 1000.0).toFixed(3)),
    };
  });

  return {
    net_power_mw: Number(netMw.toFixed(3)),
    boiler_heat_mw: Number(qMw.toFixed(3)),
    thermal_efficiency_pct: Number(main.etaTh.toFixed(2)),
    back_work_ratio_pct: Number(main.bwr.toFixed(3)),
    specific_steam_kg_kwh: Number(ssc.toFixed(3)),
    curve,
  };
}

export const rankineCycleService = {
  async simulate(req: RankineCycleRequest): Promise<RankineCycleResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/rankine-cycle/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as RankineCycleResponse;
    } catch {
      return simulateRankineCycleFallback(req);
    }
  },
};
