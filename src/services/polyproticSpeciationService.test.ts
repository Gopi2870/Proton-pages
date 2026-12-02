import { describe, it, expect, vi, beforeEach } from 'vitest';
import { polyproticSpeciationService } from './polyproticSpeciationService';
import { apiClient } from './api';

describe('polyproticSpeciationService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('maps polyprotic alpha fractions, pI, and Van Slyke buffer capacities', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        system: {
          id: 'poly-histidine',
          name: 'L-Histidine',
          formula: 'H3His^2+',
          pka_values: [1.82, 6.0, 9.17],
          species_labels: ['H3His^2+', 'H2His+', 'HHis (Zwitterion)', 'His-'],
          is_amino_acid: true,
          neutral_species_index: 2,
          notes: 'Imidazole catalysis',
        },
        total_conc_m: 0.1,
        target_ph: 7.58,
        fractions_at_ph: { 'H3His^2+': 0, 'H2His+': 0.025, 'HHis (Zwitterion)': 0.95, 'His-': 0.025 },
        dominant_species: 'HHis (Zwitterion)',
        buffer_capacity_at_ph: 0.011,
        max_buffer_capacity: 2.3,
        isoelectric_point_pi: 7.59,
        curve: [{ ph: 6, fractions: [0, 0.5, 0.5, 0], buffer_capacity_beta: 0.058 }],
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const res = await polyproticSpeciationService.analyze({
      systemId: 'poly-histidine',
      totalConcM: 0.1,
      targetPh: 7.58,
    });
    expect(res.isoelectricPointPi).toBe(7.59);
    expect(res.dominantSpecies).toContain('Zwitterion');
    expect(res.curve[0].bufferCapacityBeta).toBe(0.058);
  });
});
