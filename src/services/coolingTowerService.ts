import type { CoolingTowerRequest, CoolingTowerResponse } from '../types/coolingTower';

function satEnthalpyKjKg(tC: number): number {
  return 9.5 + 1.8 * tC + 0.045 * tC * tC;
}

export async function simulateCoolingTower(
  req: CoolingTowerRequest
): Promise<CoolingTowerResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/cooling-tower/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as CoolingTowerResponse;
    }
  } catch {
    // Fallback to deterministic local Merkel Chebyshev model
  }

  const tIn = req.water_inlet_temp_c;
  const tOut = Math.min(req.water_outlet_temp_c, tIn - 1);
  const tWb = Math.min(req.air_wet_bulb_temp_c, tOut - 0.5);

  const coolingRange = tIn - tOut;
  const approach = tOut - tWb;
  const effectiveness = coolingRange / Math.max(tIn - tWb, 0.1);

  const cW = 4.184;
  const hAIn = satEnthalpyKjKg(tWb);
  const cheb = [0.1, 0.4, 0.6, 0.9];
  let sumInv = 0;
  for (const p of cheb) {
    const tW = tOut + p * coolingRange;
    const hS = satEnthalpyKjKg(tW);
    const hA = hAIn + req.liquid_to_gas_ratio * cW * (tW - tOut);
    sumInv += 1 / Math.max(0.5, hS - hA);
  }
  const merkelNtu = ((cW * coolingRange) / 4) * sumInv;

  return {
    cooling_range_c: Number(coolingRange.toFixed(2)),
    approach_c: Number(approach.toFixed(2)),
    merkel_ntu: Number(merkelNtu.toFixed(3)),
    effectiveness: Number(effectiveness.toFixed(4)),
  };
}
