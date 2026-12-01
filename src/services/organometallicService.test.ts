import { describe, it, expect, vi, beforeEach } from 'vitest';
import { organometallicService } from './organometallicService';
import { apiClient } from './api';

describe('organometallicService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('maps 18-electron complex evaluation fields accurately', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        formula_display: '[Fe(Cp-)2]',
        metal_symbol: 'Fe',
        metal_group: 8,
        formal_oxidation_state: 2,
        d_electron_count: 6,
        coordination_number: 6,
        neutral_method_total: 18,
        ionic_method_total: 18,
        total_valence_electrons: 18,
        follows_18_electron_rule: true,
        electron_delta_from_18: 0,
        stability_classification: 'Coordinatively Saturated 18e Complex',
        predicted_geometry: 'Octahedral (Oh)',
        average_cone_angle_deg: 136.0,
        steric_crowding_level: 'Balanced Steric Profile',
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const res = await organometallicService.evaluateComplex('Fe', 0, ['cp', 'cp']);
    expect(res.totalValenceElectrons).toBe(18);
    expect(res.follows18ElectronRule).toBe(true);
    expect(res.dElectronCount).toBe(6);
  });

  it('maps catalytic cycle steps and kinetic profiles cleanly', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        reaction_name: 'Suzuki-Miyaura',
        active_catalyst_species: '[Pd0(PPh3)2]',
        substrate_class: 'aryl_bromide',
        rate_determining_step: 'Oxidative Addition',
        effective_barrier_kj_mol: 86.0,
        turnover_frequency_per_hour: 120.5,
        turnover_number_ton: 48.0,
        predicted_conversion_percent: 96.0,
        steps: [
          {
            step_number: 1,
            elementary_step: 'Oxidative Addition',
            intermediate_formula: '[Ar-Pd(II)Br(PPh3)2]',
            metal_oxidation_state: 'Pd(0) -> Pd(II)',
            valence_electron_count: 16,
            activation_barrier_kj_mol: 86.0,
            is_rate_determining: true,
            mechanistic_note: 'Concerted C-Br activation',
          },
        ],
        kinetic_time_profile: [{ time_h: 0, conversion_pct: 0 }, { time_h: 4, conversion_pct: 96 }],
        simulation_note: 'Simulated trend.',
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const cycle = await organometallicService.simulateCatalyticCycle({
      reactionType: 'suzuki_miyaura',
      ligandId: 'pph3',
      substrateClass: 'aryl_bromide',
      temperatureC: 80,
      catalystLoadingMolPct: 2,
      reactionTimeHours: 4,
    });
    expect(cycle.predictedConversionPercent).toBe(96);
    expect(cycle.steps[0].isRateDetermining).toBe(true);
    expect(cycle.kineticTimeProfile[1].conversionPct).toBe(96);
  });
});
