import { describe, it, expect } from 'vitest';
import { simulateRotaryFilter } from './rotaryFilterService';

describe('rotaryFilterService', () => {
  it('computes filtrate flow rate and cake production', async () => {
    const res = await simulateRotaryFilter({
      pressure_drop_kpa: 65,
      drum_area_m2: 12,
      submergence_fraction: 0.35,
      cycle_time_s: 120,
      slurry_conc_kg_m3: 45,
      cake_resistance_m_kg: 2.0e10,
      viscosity_pa_s: 0.001,
    });
    expect(res.filtrate_flow_rate_m3_h).toBeGreaterThan(0);
    expect(res.cake_production_kg_h).toBeGreaterThan(0);
  });
});
