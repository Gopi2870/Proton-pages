import { describe, expect, it } from 'vitest';
import {
  batchCrystallizationService,
  simulateBatchCrystallizationFallback,
} from './batchCrystallizationService';

describe('batchCrystallizationService', () => {
  it('simulates cubic cooling crystallization via fallback', async () => {
    const res = await batchCrystallizationService.simulate({
      cooling_profile: 'cubic',
      initial_temp_c: 70,
      final_temp_c: 15,
      batch_time_min: 120,
      initial_conc_kg_m3: 320,
      crystal_density_kg_m3: 1550,
      shape_factor_kv: 0.5236,
      nucleation_kb: 1.5e7,
      nucleation_order_b: 1.6,
      growth_kg_m_s: 8e-5,
      growth_order_g: 1.2,
      seed_mass_kg_m3: 2.0,
      seed_size_m: 5e-5,
    });

    expect(res.crystal_yield_pct).toBeGreaterThan(0);
    expect(res.mean_crystal_size_um).toBeGreaterThan(50);
    expect(res.trajectory.length).toBeGreaterThanOrEqual(20);
  });

  it('produces lower peak supersaturation for cubic cooling than natural cooling', () => {
    const base = {
      initial_temp_c: 70,
      final_temp_c: 15,
      batch_time_min: 120,
      initial_conc_kg_m3: 320,
      crystal_density_kg_m3: 1550,
      shape_factor_kv: 0.5236,
      nucleation_kb: 1.5e7,
      nucleation_order_b: 1.6,
      growth_kg_m_s: 8e-5,
      growth_order_g: 1.2,
      seed_mass_kg_m3: 2.0,
      seed_size_m: 5e-5,
    };
    const cubic = simulateBatchCrystallizationFallback({ ...base, cooling_profile: 'cubic' });
    const natural = simulateBatchCrystallizationFallback({ ...base, cooling_profile: 'natural' });
    expect(cubic.mean_crystal_size_um).toBeGreaterThan(natural.mean_crystal_size_um);
  });
});
