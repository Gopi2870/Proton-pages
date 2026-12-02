import { describe, it, expect, vi, beforeEach } from 'vitest';
import { latimerFrostService } from './latimerFrostService';
import { apiClient } from './api';

describe('latimerFrostService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('maps Frost volt-equivalents and pairwise multi-electron potentials', async () => {
    vi.spyOn(apiClient, 'get').mockResolvedValueOnce({
      data: {
        id: 'latimer-cu-acid',
        element_symbol: 'Cu',
        element_name: 'Copper',
        ph_regime: 'acid',
        ph_value: 0,
        thermodynamic_sink_formula: 'Cu(s)',
        thermodynamic_sink_state: 0,
        disproportionation_prone: ['Cu+'],
        points: [
          { formula: 'Cu(s)', oxidation_state: 0, volt_equivalent_ne0: 0, delta_g0_vs_element_kj: 0, disproportionates: false, adjacent_e_left: 0.52, adjacent_e_right: null, color_hex: '#c2410c', notes: 'Metal' },
          { formula: 'Cu+', oxidation_state: 1, volt_equivalent_ne0: 0.52, delta_g0_vs_element_kj: -50.2, disproportionates: true, adjacent_e_left: 0.159, adjacent_e_right: 0.52, color_hex: '#94a3b8', notes: 'Disprop' },
        ],
        couples: [{ from_state: 2, to_state: 1, e0_volts: 0.159 }],
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const diag = await latimerFrostService.getFrostDiagram('latimer-cu-acid');
    expect(diag.disproportionationProne).toEqual(['Cu+']);
    expect(diag.points[1].disproportionates).toBe(true);

    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        series_id: 'latimer-mn-acid',
        oxidized_formula: 'MnO4-',
        reduced_formula: 'Mn2+',
        electrons_n: 5,
        e0_volts: 1.508,
        delta_g0_kj_mol: -727.5,
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const pair = await latimerFrostService.computePairwise('latimer-mn-acid', 7, 2);
    expect(pair.e0Volts).toBe(1.508);
    expect(pair.electronsN).toBe(5);
  });
});
