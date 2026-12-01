import { apiClient, FORCE_MOCKS } from './api';
import {
  ElucidationVerifyResult,
  FormulaDbeResult,
  SpectralUnknownDetail,
  SpectralUnknownSummary,
} from '../types/coupledSpectroscopy';

const FALLBACK_UNKNOWN = {
  id: 'unk-ester-c4h8o2',
  title: 'Unknown A: Fruity Volatile Solvent (C4H8O2)',
  formula: 'C4H8O2',
  dbe: 1,
  difficulty: 'Introductory',
  candidate_structures: ['Ethyl acetate', 'Methyl propanoate', 'Butanoic acid', 'Butan-2-one + H2O'],
  spectrometer_freq_mhz: 400,
  ir_peaks: [
    { wavenumber_cm1: 1742, transmittance_pct: 12, shape: 'Sharp Strong', bond_assignment: 'Ester C=O stretch' },
  ],
  nmr_multiplets: [
    { shift_ppm: 4.12, multiplicity: 'Quartet', splitting_lines: 4, integration_h: 2, j_coupling_hz: 7.1, assignment: '-OCH2CH3' },
    { shift_ppm: 2.04, multiplicity: 'Singlet', splitting_lines: 1, integration_h: 3, j_coupling_hz: 0, assignment: 'CH3C(=O)-' },
    { shift_ppm: 1.26, multiplicity: 'Triplet', splitting_lines: 3, integration_h: 3, j_coupling_hz: 7.1, assignment: '-OCH2CH3' },
  ],
  ms_peaks: [
    { mz: 88, relative_intensity: 12, annotation: 'M+.' },
    { mz: 43, relative_intensity: 100, annotation: '[CH3C=O]+ Acylium' },
  ],
  nmr_spectrum_curve: [{ x: 12, y: 0 }, { x: 4.12, y: 2.0 }, { x: 0, y: 0 }],
  ir_spectrum_curve: [{ x: 4000, y: 96 }, { x: 1742, y: 12 }, { x: 500, y: 96 }],
};

export const coupledSpectroscopyService = {
  async listUnknowns(): Promise<SpectralUnknownSummary[]> {
    const raw = FORCE_MOCKS
      ? [FALLBACK_UNKNOWN]
      : (await apiClient.get<any[]>('/chemistry/elucidation/unknowns', [FALLBACK_UNKNOWN])).data;
    return (raw || []).map((u) => ({
      id: u.id,
      title: u.title,
      formula: u.formula,
      dbe: u.dbe,
      difficulty: u.difficulty,
      candidateStructures: u.candidate_structures || [],
    }));
  },

  async getUnknown(unknownId: string): Promise<SpectralUnknownDetail> {
    const res = await apiClient.get<any>(
      `/chemistry/elucidation/unknowns/${encodeURIComponent(unknownId)}`,
      FALLBACK_UNKNOWN
    );
    const d = res.data;
    return {
      id: d.id,
      title: d.title,
      formula: d.formula,
      dbe: d.dbe,
      difficulty: d.difficulty,
      candidateStructures: d.candidate_structures || [],
      spectrometerFreqMhz: d.spectrometer_freq_mhz ?? 400,
      irPeaks: (d.ir_peaks || []).map((p: any) => ({
        wavenumberCm1: p.wavenumber_cm1,
        transmittancePct: p.transmittance_pct,
        shape: p.shape,
        bondAssignment: p.bond_assignment,
      })),
      nmrMultiplets: (d.nmr_multiplets || []).map((m: any) => ({
        shiftPpm: m.shift_ppm,
        multiplicity: m.multiplicity,
        splittingLines: m.splitting_lines,
        integrationH: m.integration_h,
        jCouplingHz: m.j_coupling_hz,
        assignment: m.assignment,
      })),
      msPeaks: (d.ms_peaks || []).map((m: any) => ({
        mz: m.mz,
        relativeIntensity: m.relative_intensity,
        annotation: m.annotation,
      })),
      nmrSpectrumCurve: d.nmr_spectrum_curve || [],
      irSpectrumCurve: d.ir_spectrum_curve || [],
    };
  },

  async verifyGuess(unknownId: string, selectedStructure: string): Promise<ElucidationVerifyResult> {
    const fallback = {
      unknown_id: unknownId,
      is_correct: selectedStructure === 'Ethyl acetate',
      correct_structure: 'Ethyl acetate',
      formula: 'C4H8O2',
      dbe: 1,
      diagnostic_rationale: 'Offline preview check.',
    };
    const res = await apiClient.post<any, any>(
      '/chemistry/elucidation/verify',
      { unknown_id: unknownId, selected_structure: selectedStructure },
      fallback
    );
    const d = res.data;
    return {
      unknownId: d.unknown_id,
      isCorrect: Boolean(d.is_correct),
      correctStructure: d.correct_structure,
      formula: d.formula,
      dbe: d.dbe,
      diagnosticRationale: d.diagnostic_rationale,
    };
  },

  async computeDbe(params: {
    carbon: number;
    hydrogen: number;
    nitrogen: number;
    oxygen: number;
    halogen: number;
  }): Promise<FormulaDbeResult> {
    const dbe = params.carbon + 1 - (params.hydrogen + params.halogen - params.nitrogen) / 2;
    const fallback = {
      formula: `C${params.carbon}H${params.hydrogen}`,
      dbe,
      nominal_mass: 12 * params.carbon + params.hydrogen,
      even_electron_rule_valid: dbe >= 0,
      nitrogen_rule_note: 'Nitrogen rule parity check.',
      structural_hints: ['Inspect functional group windows.'],
    };
    const res = await apiClient.post<any, any>('/chemistry/elucidation/dbe', params, fallback);
    const d = res.data;
    return {
      formula: d.formula,
      dbe: d.dbe,
      nominalMass: d.nominal_mass,
      evenElectronRuleValid: Boolean(d.even_electron_rule_valid),
      nitrogenRuleNote: d.nitrogen_rule_note,
      structuralHints: d.structural_hints || [],
    };
  },
};
