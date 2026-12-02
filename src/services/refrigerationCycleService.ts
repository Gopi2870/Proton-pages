import type {
  RefrigerationCurvePoint,
  RefrigerationCycleRequest,
  RefrigerationCycleResponse,
} from '../types/refrigerationCycle';

const KW_PER_TON = 3.51685;

export function simulateRefrigerationCycleFallback(
  req: RefrigerationCycleRequest
): RefrigerationCycleResponse {
  const tEvapK = req.evaporator_temp_c + 273.15;
  const tCondC = Math.max(req.evaporator_temp_c + 5.0, req.condenser_temp_c);

  const calcAtCond = (tc: number) => {
    const tCK = tc + 273.15;
    const copCarnot = tEvapK / Math.max(1.0, tCK - tEvapK);
    const copAct = copCarnot * req.compressor_efficiency;
    const wKw = req.cooling_load_kw / Math.max(0.05, copAct);
    return { copCarnot, copAct, wKw };
  };

  const main = calcAtCond(tCondC);
  const qCond = req.cooling_load_kw + main.wKw;
  const tons = req.cooling_load_kw / KW_PER_TON;

  const curve: RefrigerationCurvePoint[] = [];
  for (let offset = -15; offset <= 20; offset += 5) {
    const tc = Math.max(req.evaporator_temp_c + 5.0, tCondC + offset);
    const pt = calcAtCond(tc);
    curve.push({
      condenser_temp_c: Number(tc.toFixed(1)),
      cop_carnot: Number(pt.copCarnot.toFixed(2)),
      cop_actual: Number(pt.copAct.toFixed(2)),
      compressor_power_kw: Number(pt.wKw.toFixed(2)),
    });
  }

  return {
    cop_carnot: Number(main.copCarnot.toFixed(3)),
    cop_actual: Number(main.copAct.toFixed(3)),
    compressor_power_kw: Number(main.wKw.toFixed(2)),
    condenser_heat_kw: Number(qCond.toFixed(2)),
    tons_refrigeration: Number(tons.toFixed(2)),
    curve,
  };
}

export const refrigerationCycleService = {
  async simulate(req: RefrigerationCycleRequest): Promise<RefrigerationCycleResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/refrigeration-cycle/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as RefrigerationCycleResponse;
    } catch {
      return simulateRefrigerationCycleFallback(req);
    }
  },
};
