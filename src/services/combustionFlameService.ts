import type {
  CombustionFlameRequest,
  CombustionFlameResponse,
  FlameCurvePoint,
  FuelType,
} from '../types/combustionFlame';

const FUELS: Record<FuelType, [number, number, number, number]> = {
  methane: [17.2, 1950.0, 1, 4],
  ethane: [16.1, 1980.0, 2, 6],
  propane: [15.7, 1990.0, 3, 8],
  hydrogen: [34.3, 2120.0, 0, 2],
};

export function simulateCombustionFlameFallback(
  req: CombustionFlameRequest
): CombustionFlameResponse {
  const [afrS, tMax, cN, hN] = FUELS[req.fuel];
  const phi = req.equivalence_ratio_phi;
  const afrAct = afrS / phi;
  const excessAir = Math.max(0.0, (1.0 / phi - 1.0) * 100.0);

  const flameTemp = (p: number) => {
    const penalty = 1.0 - 0.35 * Math.pow(p - 1.03, 2);
    return (
      (tMax * Math.max(0.4, penalty) + (req.inlet_temp_c - 25.0) * 0.7) *
      (1.0 - req.heat_loss_pct / 100.0)
    );
  };

  const tAd = flameTemp(phi);
  const o2Stoich = cN + hN / 4.0;
  const o2In = o2Stoich / phi;
  const n2In = o2In * 3.76;
  const co2Out = cN * Math.min(1.0, 1.0 / phi);
  const h2oOut = (hN / 2.0) * Math.min(1.0, 1.0 / phi);
  const o2Out = Math.max(0.0, o2In - o2Stoich);
  const totalMoles = Math.max(1e-6, co2Out + h2oOut + o2Out + n2In);

  const curve: FlameCurvePoint[] = [0.5, 0.7, 0.85, 1.0, 1.05, 1.2, 1.4, 1.6].map((pI) => ({
    equivalence_ratio: Number(pI.toFixed(2)),
    flame_temp_c: Number(flameTemp(pI).toFixed(1)),
  }));

  return {
    fuel: req.fuel,
    stoich_afr_mass: afrS,
    actual_afr_mass: Number(afrAct.toFixed(2)),
    excess_air_pct: Number(excessAir.toFixed(1)),
    adiabatic_flame_temp_c: Number(tAd.toFixed(1)),
    flue_co2_pct: Number(((co2Out / totalMoles) * 100.0).toFixed(2)),
    flue_h2o_pct: Number(((h2oOut / totalMoles) * 100.0).toFixed(2)),
    flue_o2_pct: Number(((o2Out / totalMoles) * 100.0).toFixed(2)),
    curve,
  };
}

export const combustionFlameService = {
  async simulate(req: CombustionFlameRequest): Promise<CombustionFlameResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/combustion-flame/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as CombustionFlameResponse;
    } catch {
      return simulateCombustionFlameFallback(req);
    }
  },
};
