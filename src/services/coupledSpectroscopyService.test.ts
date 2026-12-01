import { describe, it, expect, vi, beforeEach } from 'vitest';
import { coupledSpectroscopyService } from './coupledSpectroscopyService';
import { apiClient } from './api';

describe('coupledSpectroscopyService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('maps coupled spectroscopy unknown detail fields cleanly', async () => {
    vi.spyOn(apiClient, 'get').mockResolvedValueOnce({
      data: {
        id: 'unk-bromo-acetophenone',
        title: 'Unknown C',
        formula: 'C8H7BrO',
        dbe: 5,
        difficulty: 'Intermediate',
        candidate_structures: ['4-Bromoacetophenone', '2-Bromoacetophenone'],
        spectrometer_freq_mhz: 400,
        ir_peaks: [{ wavenumber_cm1: 1684, transmittance_pct: 11, shape: 'Sharp', bond_assignment: 'C=O' }],
        nmr_multiplets: [{ shift_ppm: 7.82, multiplicity: 'Doublet', splitting_lines: 2, integration_h: 2, j_coupling_hz: 8.5, assignment: 'Ar-H' }],
        ms_peaks: [{ mz: 198, relative_intensity: 38, annotation: 'M+.' }],
        nmr_spectrum_curve: [{ x: 12, y: 0 }, { x: 0, y: 0 }],
        ir_spectrum_curve: [{ x: 4000, y: 96 }, { x: 500, y: 96 }],
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const detail = await coupledSpectroscopyService.getUnknown('unk-bromo-acetophenone');
    expect(detail.dbe).toBe(5);
    expect(detail.irPeaks[0].wavenumberCm1).toBe(1684);
    expect(detail.nmrMultiplets[0].jCouplingHz).toBe(8.5);
  });

  it('computes DBE and checks candidate structure guesses', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        unknown_id: 'unk-ester-c4h8o2',
        is_correct: true,
        correct_structure: 'Ethyl acetate',
        formula: 'C4H8O2',
        dbe: 1,
        diagnostic_rationale: '1742 cm^-1 + 4.12 ppm quartet.',
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const verify = await coupledSpectroscopyService.verifyGuess('unk-ester-c4h8o2', 'Ethyl acetate');
    expect(verify.isCorrect).toBe(true);
    expect(verify.diagnosticRationale).toContain('1742');
  });
});
