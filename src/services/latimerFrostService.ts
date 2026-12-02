import { apiClient, FORCE_MOCKS } from './api';
import {
  FrostDiagramResult,
  LatimerSeriesSummary,
  PairwisePotentialResult,
} from '../types/latimerFrost';

const FALLBACK_SERIES: LatimerSeriesSummary = {
  id: 'latimer-mn-acid',
  elementSymbol: 'Mn',
  elementName: 'Manganese',
  phRegime: 'acid',
  phValue: 0,
  speciesCount: 6,
};

const FALLBACK_DIAGRAM: FrostDiagramResult = {
  id: 'latimer-mn-acid',
  elementSymbol: 'Mn',
  elementName: 'Manganese',
  phRegime: 'acid',
  phValue: 0,
  thermodynamicSinkFormula: 'Mn2+',
  thermodynamicSinkState: 2,
  disproportionationProne: ['MnO4^2-', 'Mn3+'],
  points: [
    { formula: 'Mn(s)', oxidationState: 0, voltEquivalentNe0: 0, deltaG0VsElementKj: 0, disproportionates: false, adjacentELeft: -1.18, adjacentERight: null, colorHex: '#64748b', notes: 'Elemental reference' },
    { formula: 'Mn2+', oxidationState: 2, voltEquivalentNe0: -2.36, deltaG0VsElementKj: 227.7, disproportionates: false, adjacentELeft: 1.51, adjacentERight: -1.18, colorHex: '#f472b6', notes: 'Thermodynamic sink' },
    { formula: 'MnO4-', oxidationState: 7, voltEquivalentNe0: 5.18, deltaG0VsElementKj: -499.8, disproportionates: false, adjacentELeft: null, adjacentERight: 0.56, colorHex: '#9333ea', notes: 'Strong oxidant' },
  ],
  couples: [
    { fromState: 7, toState: 6, e0Volts: 0.56 },
    { fromState: 2, toState: 0, e0Volts: -1.18 },
  ],
};

export const latimerFrostService = {
  async listSeries(): Promise<LatimerSeriesSummary[]> {
    if (FORCE_MOCKS) return [FALLBACK_SERIES];
    const res = await apiClient.get<any[]>('/chemistry/latimer-frost/series', [FALLBACK_SERIES]);
    return (res.data || []).map((s) => ({
      id: s.id,
      elementSymbol: s.element_symbol ?? s.elementSymbol,
      elementName: s.element_name ?? s.elementName,
      phRegime: s.ph_regime ?? s.phRegime,
      phValue: s.ph_value ?? s.phValue,
      speciesCount: s.species_count ?? s.speciesCount,
    }));
  },

  async getFrostDiagram(seriesId: string): Promise<FrostDiagramResult> {
    if (FORCE_MOCKS) return FALLBACK_DIAGRAM;
    const res = await apiClient.get<any>(
      `/chemistry/latimer-frost/series/${encodeURIComponent(seriesId)}`,
      FALLBACK_DIAGRAM
    );
    const d = res.data;
    return {
      id: d.id,
      elementSymbol: d.element_symbol ?? d.elementSymbol,
      elementName: d.element_name ?? d.elementName,
      phRegime: d.ph_regime ?? d.phRegime,
      phValue: d.ph_value ?? d.phValue,
      thermodynamicSinkFormula: d.thermodynamic_sink_formula ?? d.thermodynamicSinkFormula,
      thermodynamicSinkState: d.thermodynamic_sink_state ?? d.thermodynamicSinkState,
      disproportionationProne: d.disproportionation_prone ?? d.disproportionationProne ?? [],
      points: (d.points || []).map((p: any) => ({
        formula: p.formula,
        oxidationState: p.oxidation_state ?? p.oxidationState,
        voltEquivalentNe0: p.volt_equivalent_ne0 ?? p.voltEquivalentNe0,
        deltaG0VsElementKj: p.delta_g0_vs_element_kj ?? p.deltaG0VsElementKj,
        disproportionates: Boolean(p.disproportionates),
        adjacentELeft: p.adjacent_e_left ?? p.adjacentELeft ?? null,
        adjacentERight: p.adjacent_e_right ?? p.adjacentERight ?? null,
        colorHex: p.color_hex ?? p.colorHex,
        notes: p.notes,
      })),
      couples: (d.couples || []).map((c: any) => ({
        fromState: c.from_state ?? c.fromState,
        toState: c.to_state ?? c.toState,
        e0Volts: c.e0_volts ?? c.e0Volts,
      })),
    };
  },

  async computePairwise(
    seriesId: string,
    oxidizedState: number,
    reducedState: number
  ): Promise<PairwisePotentialResult> {
    const fallback = {
      series_id: seriesId,
      oxidized_formula: 'MnO4-',
      reduced_formula: 'Mn2+',
      electrons_n: 5,
      e0_volts: 1.508,
      delta_g0_kj_mol: -727.5,
    };
    const res = await apiClient.post<any, any>(
      '/chemistry/latimer-frost/pairwise',
      {
        series_id: seriesId,
        oxidized_state: oxidizedState,
        reduced_state: reducedState,
      },
      fallback
    );
    const d = res.data;
    return {
      seriesId: d.series_id ?? d.seriesId,
      oxidizedFormula: d.oxidized_formula ?? d.oxidizedFormula,
      reducedFormula: d.reduced_formula ?? d.reducedFormula,
      electronsN: d.electrons_n ?? d.electronsN,
      e0Volts: d.e0_volts ?? d.e0Volts,
      deltaG0KjMol: d.delta_g0_kj_mol ?? d.deltaG0KjMol,
    };
  },
};
