import { describe, it, expect, vi, beforeEach } from 'vitest';
import { spectralAtlasService } from './spectralAtlasService';
import { apiClient } from './api';

describe('spectralAtlasService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('matches IR, 1H/13C NMR, and MS diagnostic signals to structural motifs', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        total_candidates: 1,
        matches: [
          {
            motif: {
              id: 'spec-aldehyde-cho',
              functional_group: 'Aldehyde (-CHO)',
              category: 'Carbonyl',
              ir_min_cm1: 1715,
              ir_max_cm1: 1740,
              ir_secondary_cm1: '2720 & 2820 cm^-1',
              nmr_1h_min_ppm: 9.4,
              nmr_1h_max_ppm: 10.2,
              nmr_13c_min_ppm: 190,
              nmr_13c_max_ppm: 205,
              ms_diagnostic_ions: [29, 28],
              ms_neutral_losses: ['M-29 (-CHO.)'],
              uv_lambda_max_nm: 290,
              diagnostic_notes: 'Downfield aldehyde CHO.',
            },
            confidence_score: 100.0,
            matched_signals: ['IR 1725 cm^-1', '1H NMR 9.82 ppm'],
          },
        ],
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const diag = await spectralAtlasService.diagnosePeaks({
      observedIrCm1: 1725,
      observed1hPpm: 9.82,
      observed13cPpm: 196,
      observedMsIon: 29,
    });
    expect(diag.totalCandidates).toBe(1);
    expect(diag.matches[0].motif.id).toBe('spec-aldehyde-cho');
    expect(diag.matches[0].confidenceScore).toBe(100);
  });
});
