import { describe, it, expect, vi, beforeEach } from 'vitest';
import { bioinorganicService } from './bioinorganicService';
import { apiClient } from './api';

describe('bioinorganicService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('maps oxygen binding cooperativity parameters accurately', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        carrier: 'hemoglobin',
        hill_coefficient_n: 2.8,
        p50_mmhg: 32.1,
        lung_saturation_pct: 96.1,
        resting_tissue_saturation_pct: 64.5,
        active_muscle_saturation_pct: 21.0,
        o2_delivery_efficiency_pct: 75.1,
        curve: [{ po2_mmhg: 40, fractional_saturation_y: 0.645 }],
        bohr_shift_explanation: 'Right shifted.',
        simulation_note: 'Hill model.',
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const res = await bioinorganicService.simulateOxygenBinding({
      carrier: 'hemoglobin',
      bloodPh: 7.2,
      temperatureC: 38,
      bpgMm: 5.0,
    });
    expect(res.p50Mmhg).toBe(32.1);
    expect(res.o2DeliveryEfficiencyPct).toBe(75.1);
  });

  it('maps reversible enzyme inhibition apparent kinetic parameters', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        inhibition_mode: 'competitive',
        apparent_vmax_um_min: 100,
        apparent_km_mm: 7.5,
        alpha_factor: 3.0,
        alpha_prime_factor: 1.0,
        kinetic_signature: 'Competitive',
        curve: [],
        simulation_note: 'Michaelis-Menten.',
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const res = await bioinorganicService.simulateEnzymeKinetics({
      vmaxUmMin: 100,
      kmMm: 2.5,
      inhibitionMode: 'competitive',
      inhibitorConcMm: 3,
      kiMm: 1.5,
      maxSubstrateMm: 25,
    });
    expect(res.apparentKmMm).toBe(7.5);
    expect(res.alphaFactor).toBe(3.0);
  });
});
