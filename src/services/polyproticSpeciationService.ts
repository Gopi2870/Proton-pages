import { apiClient, FORCE_MOCKS } from './api';
import {
  PolyproticAnalysisResult,
  PolyproticSystemSpec,
} from '../types/polyproticSpeciation';

const FALLBACK_SYSTEM: PolyproticSystemSpec = {
  id: 'poly-phosphoric',
  name: 'Phosphoric Acid (Cellular / HPLC Buffer)',
  formula: 'H3PO4',
  pkaValues: [2.16, 7.21, 12.32],
  speciesLabels: ['H3PO4', 'H2PO4-', 'HPO4^2-', 'PO4^3-'],
  isAminoAcid: false,
  neutralSpeciesIndex: null,
  notes: 'Buffers near physiological pH 7.21.',
};

function mapSys(s: any): PolyproticSystemSpec {
  return {
    id: s.id,
    name: s.name,
    formula: s.formula,
    pkaValues: s.pka_values ?? s.pkaValues ?? [],
    speciesLabels: s.species_labels ?? s.speciesLabels ?? [],
    isAminoAcid: Boolean(s.is_amino_acid ?? s.isAminoAcid),
    neutralSpeciesIndex: s.neutral_species_index ?? s.neutralSpeciesIndex ?? null,
    notes: s.notes,
  };
}

export const polyproticSpeciationService = {
  async listSystems(): Promise<PolyproticSystemSpec[]> {
    if (FORCE_MOCKS) return [FALLBACK_SYSTEM];
    const res = await apiClient.get<any[]>('/chemistry/polyprotic/systems', [FALLBACK_SYSTEM]);
    return (res.data || []).map(mapSys);
  },

  async analyze(params: {
    systemId: string;
    totalConcM: number;
    targetPh: number;
  }): Promise<PolyproticAnalysisResult> {
    const fallback = {
      system: FALLBACK_SYSTEM,
      total_conc_m: params.totalConcM,
      target_ph: params.targetPh,
      fractions_at_ph: { H3PO4: 0, 'H2PO4-': 0.5, 'HPO4^2-': 0.5, 'PO4^3-': 0 },
      dominant_species: 'H2PO4-',
      buffer_capacity_at_ph: 0.0576,
      max_buffer_capacity: 0.25,
      isoelectric_point_pi: null,
      curve: [
        { ph: 0, fractions: [0.99, 0.01, 0, 0], buffer_capacity_beta: 2.3 },
        { ph: 7, fractions: [0, 0.62, 0.38, 0], buffer_capacity_beta: 0.055 },
        { ph: 14, fractions: [0, 0, 0.02, 0.98], buffer_capacity_beta: 2.3 },
      ],
    };

    const res = await apiClient.post<any, any>(
      '/chemistry/polyprotic/analyze',
      {
        system_id: params.systemId,
        total_conc_m: params.totalConcM,
        target_ph: params.targetPh,
      },
      fallback
    );

    const d = res.data;
    return {
      system: mapSys(d.system),
      totalConcM: d.total_conc_m ?? d.totalConcM,
      targetPh: d.target_ph ?? d.targetPh,
      fractionsAtPh: d.fractions_at_ph ?? d.fractionsAtPh ?? {},
      dominantSpecies: d.dominant_species ?? d.dominantSpecies,
      bufferCapacityAtPh: d.buffer_capacity_at_ph ?? d.bufferCapacityAtPh,
      maxBufferCapacity: d.max_buffer_capacity ?? d.maxBufferCapacity,
      isoelectricPointPi: d.isoelectric_point_pi ?? d.isoelectricPointPi ?? null,
      curve: (d.curve || []).map((pt: any) => ({
        ph: pt.ph,
        fractions: pt.fractions || [],
        bufferCapacityBeta: pt.buffer_capacity_beta ?? pt.bufferCapacityBeta,
      })),
    };
  },
};
