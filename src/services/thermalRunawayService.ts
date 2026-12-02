import type {
  SemenovCurvePoint,
  ThermalRunawayRequest,
  ThermalRunawayResponse,
} from '../types/thermalRunaway';

const R_J_MOL_K = 8.31446;

export function simulateThermalRunawayFallback(
  req: ThermalRunawayRequest
): ThermalRunawayResponse {
  const tcK = req.coolant_temp_c + 273.15;
  const eaJ = req.activation_energy_kj_mol * 1000.0;
  const dhJ = req.heat_of_reaction_kj_mol * 1000.0;

  const qGenW = (tK: number) => {
    const kT = req.pre_exp_factor_s_inv * Math.exp(-eaJ / (R_J_MOL_K * tK));
    return req.reactor_volume_m3 * dhJ * kT * req.reactant_conc_mol_m3;
  };

  const qTc = qGenW(tcK);
  const psi = (qTc * eaJ) / (req.ua_w_k * R_J_MOL_K * tcK * tcK);
  const psiCrit = Math.exp(-1.0);
  const runaway = psi > psiCrit;
  const dtAd = (dhJ * req.reactant_conc_mol_m3) / req.fluid_cp_j_m3_k;

  const curve: SemenovCurvePoint[] = [];
  for (let offset = -10; offset <= 40; offset += 5) {
    const tC = req.coolant_temp_c + offset;
    const tK = tC + 273.15;
    curve.push({
      temp_c: Number(tC.toFixed(1)),
      heat_gen_kw: Number((qGenW(tK) / 1000.0).toFixed(2)),
      heat_rem_kw: Number(((req.ua_w_k * (tC - req.coolant_temp_c)) / 1000.0).toFixed(2)),
    });
  }

  return {
    semenov_number_psi: Number(psi.toFixed(4)),
    critical_semenov: Number(psiCrit.toFixed(4)),
    runaway_risk: runaway,
    adiabatic_temp_rise_c: Number(dtAd.toFixed(2)),
    heat_gen_at_tc_kw: Number((qTc / 1000.0).toFixed(2)),
    curve,
  };
}

export const thermalRunawayService = {
  async simulate(req: ThermalRunawayRequest): Promise<ThermalRunawayResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/thermal-runaway/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as ThermalRunawayResponse;
    } catch {
      return simulateThermalRunawayFallback(req);
    }
  },
};
