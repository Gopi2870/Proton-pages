import type {
  MembraneSeparationRequest,
  MembraneSeparationResponse,
  StageCutCurvePoint,
} from '../types/membraneSeparation';

const GPU_TO_SI = 3.348e-10;

function solveWellMixedPermeate(
  xF: number,
  alpha: number,
  prRatio: number,
  theta: number
): { yP: number; xR: number } {
  let yP = Math.min(0.999, (xF * alpha) / (1.0 + (alpha - 1.0) * xF));
  for (let i = 0; i < 25; i += 1) {
    const xR = Math.max(1e-6, Math.min(0.9999, (xF - theta * yP) / (1.0 - theta)));
    const num = alpha * (xR - prRatio * yP);
    const den = (xR - prRatio * yP) * alpha + (1.0 - xR - prRatio * (1.0 - yP));
    const yNew = den > 1e-9 ? Math.max(1e-6, Math.min(0.9999, num / den)) : yP;
    yP = 0.5 * yP + 0.5 * yNew;
  }
  const xR = Math.max(1e-6, Math.min(0.9999, (xF - theta * yP) / (1.0 - theta)));
  return { yP, xR };
}

export function simulateMembraneSeparationFallback(
  req: MembraneSeparationRequest
): MembraneSeparationResponse {
  const alpha = req.permeance_a_gpu / req.permeance_b_gpu;
  const prRatio = Math.min(0.95, req.permeate_pressure_bar / req.feed_pressure_bar);

  const { yP, xR } = solveWellMixedPermeate(
    req.feed_mole_fraction_a,
    alpha,
    prRatio,
    req.stage_cut_theta
  );

  const pASi = req.permeance_a_gpu * GPU_TO_SI;
  const drivingForcePa = Math.max(
    100.0,
    (req.feed_pressure_bar * xR - req.permeate_pressure_bar * yP) * 1e5
  );
  const areaM2 = (req.stage_cut_theta * req.feed_flow_mol_s * yP) / (pASi * drivingForcePa);

  const tempK = req.ro_temp_c + 273.15;
  const molarityMolL = req.ro_feed_conc_kg_m3 / 58.44;
  const piBar = 2.0 * molarityMolL * 0.08314 * tempK;
  const netDpBar = Math.max(0.0, req.ro_applied_pressure_bar - piBar);
  const waterFluxLmh = req.ro_water_permeability_lmh_bar * netDpBar;
  const rejectionPct =
    waterFluxLmh + req.ro_salt_permeability_lmh > 0
      ? (waterFluxLmh / (waterFluxLmh + req.ro_salt_permeability_lmh)) * 100.0
      : 0.0;

  const curve: StageCutCurvePoint[] = [];
  for (let k = 1; k < 10; k += 1) {
    const th = k * 0.1;
    const pt = solveWellMixedPermeate(req.feed_mole_fraction_a, alpha, prRatio, th);
    curve.push({
      stage_cut: Number(th.toFixed(2)),
      permeate_purity_a: Number(pt.yP.toFixed(4)),
      retentate_purity_a: Number(pt.xR.toFixed(4)),
    });
  }

  return {
    mode: req.mode,
    selectivity_alpha: Number(alpha.toFixed(3)),
    permeate_purity_a: Number(yP.toFixed(4)),
    retentate_purity_a: Number(xR.toFixed(4)),
    required_area_m2: Number(areaM2.toFixed(3)),
    osmotic_pressure_bar: Number(piBar.toFixed(3)),
    water_flux_lmh: Number(waterFluxLmh.toFixed(2)),
    salt_rejection_pct: Number(rejectionPct.toFixed(2)),
    curve,
  };
}

export const membraneSeparationService = {
  async simulate(req: MembraneSeparationRequest): Promise<MembraneSeparationResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/membrane-separation/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as MembraneSeparationResponse;
    } catch {
      return simulateMembraneSeparationFallback(req);
    }
  },
};
