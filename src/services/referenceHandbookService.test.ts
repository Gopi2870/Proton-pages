import { describe, it, expect, vi, beforeEach } from 'vitest';
import { referenceHandbookService } from './referenceHandbookService';
import { apiClient } from './api';

describe('referenceHandbookService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches and maps pKa and solvent reference rows', async () => {
    vi.spyOn(apiClient, 'get')
      .mockResolvedValueOnce({
        data: [
          {
            id: 'pka-acetic',
            acid_formula: 'CH3COOH',
            conjugate_base: 'CH3COO-',
            name: 'Acetic Acid',
            pka: 4.76,
            category: 'Carboxylic Acid',
            solvent: 'Water',
          },
        ],
        status: 200,
        timestamp: new Date().toISOString(),
      })
      .mockResolvedValueOnce({
        data: [
          {
            id: 'solv-cdcl3',
            name: 'Chloroform-d',
            formula: 'CDCl3',
            bp_c: 61.2,
            dielectric: 4.81,
            uv_cutoff_nm: 245,
            nmr_1h_residual_ppm: 7.26,
            nmr_13c_ppm: '77.16 (triplet)',
          },
        ],
        status: 200,
        timestamp: new Date().toISOString(),
      });

    const pka = await referenceHandbookService.listPka('acetic');
    expect(pka[0].acidFormula).toBe('CH3COOH');
    expect(pka[0].pka).toBe(4.76);

    const solvents = await referenceHandbookService.listSolvents('cdcl3');
    expect(solvents[0].nmr1hResidualPpm).toBe(7.26);
    expect(solvents[0].uvCutoffNm).toBe(245);
  });

  it('computes paired galvanic cell potential and spontaneity', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        cathode: { id: 'redox-cu2-cu', half_reaction: 'Cu2+ + 2e- -> Cu', oxidant: 'Cu2+', reductant: 'Cu(s)', electrons_n: 2, e0_volts: 0.34 },
        anode: { id: 'redox-zn2', half_reaction: 'Zn2+ + 2e- -> Zn', oxidant: 'Zn2+', reductant: 'Zn(s)', electrons_n: 2, e0_volts: -0.76 },
        balanced_electrons_n: 2,
        e0_cell_volts: 1.1,
        delta_g0_kj_mol: -212.27,
        spontaneous: true,
        cell_notation: 'Zn(s) | Zn2+ || Cu2+ | Cu(s)',
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const cell = await referenceHandbookService.pairRedoxCell('redox-cu2-cu', 'redox-zn2');
    expect(cell.e0CellVolts).toBe(1.1);
    expect(cell.spontaneous).toBe(true);
    expect(cell.balancedElectronsN).toBe(2);
  });
});
