import { apiClient, FORCE_MOCKS } from './api';
import {
  PkaEntry,
  RedoxCellPairResult,
  RedoxHalfCellEntry,
  SolventEntry,
  ThermochemEntry,
} from '../types/referenceHandbook';

const FALLBACK_PKA: PkaEntry[] = [
  { id: 'pka-hcl', acidFormula: 'HCl', conjugateBase: 'Cl-', name: 'Hydrochloric Acid', pka: -6.3, category: 'Inorganic Strong Acid', solvent: 'Water' },
  { id: 'pka-acetic', acidFormula: 'CH3COOH', conjugateBase: 'CH3COO-', name: 'Acetic Acid', pka: 4.76, category: 'Carboxylic Acid', solvent: 'Water' },
  { id: 'pka-nh4', acidFormula: 'NH4+', conjugateBase: 'NH3', name: 'Ammonium Ion', pka: 9.25, category: 'Amine Conjugate Acid', solvent: 'Water' },
];

const FALLBACK_REDOX: RedoxHalfCellEntry[] = [
  { id: 'redox-cu2-cu', halfReaction: 'Cu2+(aq) + 2e- -> Cu(s)', oxidant: 'Cu2+', reductant: 'Cu(s)', electronsN: 2, e0Volts: 0.34 },
  { id: 'redox-zn2', halfReaction: 'Zn2+(aq) + 2e- -> Zn(s)', oxidant: 'Zn2+', reductant: 'Zn(s)', electronsN: 2, e0Volts: -0.76 },
];

const FALLBACK_THERMO: ThermochemEntry[] = [
  { id: 'tc-h2o-l', formula: 'H2O(l)', name: 'Water (liquid)', deltaHfKj: -285.8, deltaGfKj: -237.1, s0JMolK: 70.0, cpJMolK: 75.3 },
  { id: 'tc-co2-g', formula: 'CO2(g)', name: 'Carbon Dioxide', deltaHfKj: -393.5, deltaGfKj: -394.4, s0JMolK: 213.8, cpJMolK: 37.1 },
];

const FALLBACK_SOLVENTS: SolventEntry[] = [
  { id: 'solv-cdcl3', name: 'Chloroform-d', formula: 'CDCl3', bpC: 61.2, dielectric: 4.81, uvCutoffNm: 245, nmr1hResidualPpm: 7.26, nmr13cPpm: '77.16 (triplet)' },
  { id: 'solv-dmso', name: 'Dimethyl Sulfoxide-d6', formula: '(CD3)2SO', bpC: 189.0, dielectric: 46.7, uvCutoffNm: 268, nmr1hResidualPpm: 2.50, nmr13cPpm: '39.52 (septet)' },
];

function mapPka(r: any): PkaEntry {
  return {
    id: r.id,
    acidFormula: r.acid_formula ?? r.acidFormula,
    conjugateBase: r.conjugate_base ?? r.conjugateBase,
    name: r.name,
    pka: r.pka,
    category: r.category,
    solvent: r.solvent,
  };
}

function mapRedox(r: any): RedoxHalfCellEntry {
  return {
    id: r.id,
    halfReaction: r.half_reaction ?? r.halfReaction,
    oxidant: r.oxidant,
    reductant: r.reductant,
    electronsN: r.electrons_n ?? r.electronsN,
    e0Volts: r.e0_volts ?? r.e0Volts,
  };
}

export const referenceHandbookService = {
  async listPka(search?: string): Promise<PkaEntry[]> {
    if (FORCE_MOCKS) return FALLBACK_PKA;
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    const res = await apiClient.get<any[]>(`/chemistry/handbook/pka${query}`, FALLBACK_PKA);
    return (res.data || []).map(mapPka);
  },

  async listRedox(search?: string): Promise<RedoxHalfCellEntry[]> {
    if (FORCE_MOCKS) return FALLBACK_REDOX;
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    const res = await apiClient.get<any[]>(`/chemistry/handbook/redox${query}`, FALLBACK_REDOX);
    return (res.data || []).map(mapRedox);
  },

  async listThermochem(search?: string): Promise<ThermochemEntry[]> {
    if (FORCE_MOCKS) return FALLBACK_THERMO;
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    const res = await apiClient.get<any[]>(`/chemistry/handbook/thermochem${query}`, FALLBACK_THERMO);
    return (res.data || []).map((t) => ({
      id: t.id,
      formula: t.formula,
      name: t.name,
      deltaHfKj: t.delta_hf_kj ?? t.deltaHfKj,
      deltaGfKj: t.delta_gf_kj ?? t.deltaGfKj,
      s0JMolK: t.s0_j_mol_k ?? t.s0JMolK,
      cpJMolK: t.cp_j_mol_k ?? t.cpJMolK,
    }));
  },

  async listSolvents(search?: string): Promise<SolventEntry[]> {
    if (FORCE_MOCKS) return FALLBACK_SOLVENTS;
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    const res = await apiClient.get<any[]>(`/chemistry/handbook/solvents${query}`, FALLBACK_SOLVENTS);
    return (res.data || []).map((s) => ({
      id: s.id,
      name: s.name,
      formula: s.formula,
      bpC: s.bp_c ?? s.bpC,
      dielectric: s.dielectric,
      uvCutoffNm: s.uv_cutoff_nm ?? s.uvCutoffNm,
      nmr1hResidualPpm: s.nmr_1h_residual_ppm ?? s.nmr1hResidualPpm,
      nmr13cPpm: s.nmr_13c_ppm ?? s.nmr13cPpm,
    }));
  },

  async pairRedoxCell(cathodeId: string, anodeId: string, temperatureK = 298.15): Promise<RedoxCellPairResult> {
    const fallback = {
      cathode: FALLBACK_REDOX[0],
      anode: FALLBACK_REDOX[1],
      balanced_electrons_n: 2,
      e0_cell_volts: 1.1,
      delta_g0_kj_mol: -212.27,
      spontaneous: true,
      cell_notation: 'Zn(s) | Zn2+ || Cu2+ | Cu(s)',
    };
    const res = await apiClient.post<any, any>(
      '/chemistry/handbook/redox-pair',
      { cathode_id: cathodeId, anode_id: anodeId, temperature_k: temperatureK },
      fallback
    );
    const d = res.data;
    return {
      cathode: mapRedox(d.cathode),
      anode: mapRedox(d.anode),
      balancedElectronsN: d.balanced_electrons_n ?? d.balancedElectronsN,
      e0CellVolts: d.e0_cell_volts ?? d.e0CellVolts,
      deltaG0KjMol: d.delta_g0_kj_mol ?? d.deltaG0KjMol,
      spontaneous: Boolean(d.spontaneous),
      cellNotation: d.cell_notation ?? d.cellNotation,
    };
  },
};
