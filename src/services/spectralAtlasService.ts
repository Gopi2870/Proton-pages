import { apiClient, FORCE_MOCKS } from './api';
import {
  SpectralDiagnosisResult,
  SpectralMotifSpec,
} from '../types/spectralAtlas';

const FALLBACK_MOTIF: SpectralMotifSpec = {
  id: 'spec-ester-co2r',
  functionalGroup: 'Aliphatic / Conjugated Ester (-COOR)',
  category: 'Carbonyl',
  irMinCm1: 1720,
  irMaxCm1: 1750,
  irSecondaryCm1: '1150-1250 cm^-1 (Rule of Three C-O)',
  nmr1hMinPpm: 3.6,
  nmr1hMaxPpm: 4.4,
  nmr13cMinPpm: 165,
  nmr13cMaxPpm: 176,
  msDiagnosticIons: [43, 59, 73, 74],
  msNeutralLosses: ['M-31 (-OCH3)', 'M-45 (-OC2H5)'],
  uvLambdaMaxNm: 205,
  diagnosticNotes: 'Strong carbonyl stretch near 1735 cm^-1 with deshielded -OCH2- resonance.',
};

function mapMotif(m: any): SpectralMotifSpec {
  return {
    id: m.id,
    functionalGroup: m.functional_group ?? m.functionalGroup,
    category: m.category,
    irMinCm1: m.ir_min_cm1 ?? m.irMinCm1,
    irMaxCm1: m.ir_max_cm1 ?? m.irMaxCm1,
    irSecondaryCm1: m.ir_secondary_cm1 ?? m.irSecondaryCm1,
    nmr1hMinPpm: m.nmr_1h_min_ppm ?? m.nmr1hMinPpm,
    nmr1hMaxPpm: m.nmr_1h_max_ppm ?? m.nmr1hMaxPpm,
    nmr13cMinPpm: m.nmr_13c_min_ppm ?? m.nmr13cMinPpm,
    nmr13cMaxPpm: m.nmr_13c_max_ppm ?? m.nmr13cMaxPpm,
    msDiagnosticIons: m.ms_diagnostic_ions ?? m.msDiagnosticIons ?? [],
    msNeutralLosses: m.ms_neutral_losses ?? m.msNeutralLosses ?? [],
    uvLambdaMaxNm: m.uv_lambda_max_nm ?? m.uvLambdaMaxNm,
    diagnosticNotes: m.diagnostic_notes ?? m.diagnosticNotes,
  };
}

export const spectralAtlasService = {
  async listMotifs(search?: string): Promise<SpectralMotifSpec[]> {
    if (FORCE_MOCKS) return [FALLBACK_MOTIF];
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    const res = await apiClient.get<any[]>(`/chemistry/spectral-atlas/motifs${query}`, [
      FALLBACK_MOTIF,
    ]);
    return (res.data || []).map(mapMotif);
  },

  async diagnosePeaks(params: {
    observedIrCm1?: number;
    observed1hPpm?: number;
    observed13cPpm?: number;
    observedMsIon?: number;
  }): Promise<SpectralDiagnosisResult> {
    const fallback = {
      total_candidates: 1,
      matches: [
        {
          motif: FALLBACK_MOTIF,
          confidence_score: 100,
          matched_signals: ['IR 1738 cm^-1', '1H NMR 4.12 ppm'],
        },
      ],
    };

    const res = await apiClient.post<any, any>(
      '/chemistry/spectral-atlas/diagnose',
      {
        observed_ir_cm1: params.observedIrCm1 ?? null,
        observed_1h_ppm: params.observed1hPpm ?? null,
        observed_13c_ppm: params.observed13cPpm ?? null,
        observed_ms_ion: params.observedMsIon ?? null,
      },
      fallback
    );

    const d = res.data;
    return {
      totalCandidates: d.total_candidates ?? d.totalCandidates ?? 0,
      matches: (d.matches || []).map((item: any) => ({
        motif: mapMotif(item.motif),
        confidenceScore: item.confidence_score ?? item.confidenceScore,
        matchedSignals: item.matched_signals ?? item.matchedSignals ?? [],
      })),
    };
  },
};
