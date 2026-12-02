import type {
  FloryHugginsRequest,
  FloryHugginsResponse,
  PolymerSystemSpec,
} from '../types/polymerFlory';

const FALLBACK_SYSTEMS: PolymerSystemSpec[] = [
  {
    id: 'ps-cyclohexane',
    polymer: 'Polystyrene (PS)',
    solvent: 'Cyclohexane',
    monomer_mass_g_mol: 104.15,
    chi_a: -0.34,
    chi_b_k: 258.0,
    theta_temp_k: 307.65,
    mark_houwink_k: 0.084,
    mark_houwink_a: 0.5,
  },
  {
    id: 'ps-toluene',
    polymer: 'Polystyrene (PS)',
    solvent: 'Toluene',
    monomer_mass_g_mol: 104.15,
    chi_a: 0.34,
    chi_b_k: 28.0,
    theta_temp_k: 160.0,
    mark_houwink_k: 0.011,
    mark_houwink_a: 0.725,
  },
];

export const polymerFloryService = {
  async listSystems(): Promise<PolymerSystemSpec[]> {
    try {
      const resp = await fetch('/api/v1/chemistry/polymer-flory/systems');
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = (await resp.json()) as { systems: PolymerSystemSpec[] };
      return data.systems;
    } catch {
      return FALLBACK_SYSTEMS;
    }
  },

  async analyze(req: FloryHugginsRequest): Promise<FloryHugginsResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/polymer-flory/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as FloryHugginsResponse;
    } catch {
      const sys = FALLBACK_SYSTEMS.find((s) => s.id === req.system_id) ?? FALLBACK_SYSTEMS[0];
      const n = req.degree_of_polymerization;
      const phi = req.volume_fraction_polymer;
      const chi = sys.chi_a + sys.chi_b_k / req.temperature_k;
      const chiCrit = 0.5 * Math.pow(1 + 1 / Math.sqrt(n), 2);
      const dg = (1 - phi) * Math.log(1 - phi) + (phi / n) * Math.log(phi) + chi * phi * (1 - phi);
      const pdi = 1 + 1 / req.schultz_z;
      const mn = n * sys.monomer_mass_g_mol;
      const mw = mn * pdi;
      const visc = sys.mark_houwink_k * Math.pow(mw, sys.mark_houwink_a);
      return {
        system: sys,
        chi_parameter: Number(chi.toFixed(4)),
        chi_critical: Number(chiCrit.toFixed(4)),
        miscible: chi < chiCrit,
        delta_g_mix_rt: Number(dg.toFixed(5)),
        mn_g_mol: Number(mn.toFixed(1)),
        mw_g_mol: Number(mw.toFixed(1)),
        pdi: Number(pdi.toFixed(3)),
        intrinsic_viscosity_ml_g: Number(visc.toFixed(2)),
        phase_curve: [],
      };
    }
  },
};
