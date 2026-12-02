import type {
  CoolingTowerRequest,
  CoolingTowerResponse,
  MerkelCurvePoint,
} from '../types/coolingTower';

const CP_WATER = 4.184;

function satEnthalpyKjKg(tempC: number): number {
  const pSat = 0.61078 * Math.exp((17.27 * tempC) / (tempC + 237.3));
  const pAtm = 101.325;
  const ySat = 0.622 * (pSat / Math.max(1.0, pAtm - pSat));
  return 1.006 * tempC + ySat * (2501.0 + 1.86 * tempC);
}

export function simulateCoolingTowerFallback(req: CoolingTowerRequest): CoolingTowerResponse {
  const tIn = req.water_inlet_temp_c;
  const tOut = Math.min(tIn - 0.5, req.water_outlet_temp_c);
  const tWb = Math.min(tOut - 0.5, req.air_wet_bulb_temp_c);

  const coolingRange = tIn - tOut;
  const approach = tOut - tWb;

  const hAirIn = satEnthalpyKjKg(tWb);
  const hAirOut = hAirIn + req.liquid_to_gas_ratio * CP_WATER * coolingRange;

  const steps = 20;
  const dt = coolingRange / steps;
  let ntu = 0;
  const curve: MerkelCurvePoint[] = [];

  for (let i = 0; i <= steps; i += 1) {
    const tW = tOut + i * dt;
    const hS = satEnthalpyKjKg(tW);
    const hA = hAirIn + req.liquid_to_gas_ratio * CP_WATER * (tW - tOut);
    const driving = Math.max(1.0, hS - hA);
    const weight = i === 0 || i === steps ? 0.5 : 1.0;
    ntu += weight * (CP_WATER / driving) * dt;

    if (i % 2 === 0) {
      curve.push({
        water_temp_c: Number(tW.toFixed(2)),
        sat_enthalpy_kj_kg: Number(hS.toFixed(2)),
        air_enthalpy_kj_kg: Number(hA.toFixed(2)),
      });
    }
  }

  const evapPct = 0.153 * coolingRange;
  const evapKgS = req.water_flow_kg_s * (evapPct / 100.0);

  return {
    cooling_range_c: Number(coolingRange.toFixed(2)),
    approach_c: Number(approach.toFixed(2)),
    merkel_ntu: Number(ntu.toFixed(4)),
    evaporation_loss_kg_s: Number(evapKgS.toFixed(3)),
    evaporation_loss_pct: Number(evapPct.toFixed(2)),
    air_outlet_enthalpy_kj_kg: Number(hAirOut.toFixed(2)),
    curve,
  };
}

export const coolingTowerService = {
  async simulate(req: CoolingTowerRequest): Promise<CoolingTowerResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/cooling-tower/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as CoolingTowerResponse;
    } catch {
      return simulateCoolingTowerFallback(req);
    }
  },
};
