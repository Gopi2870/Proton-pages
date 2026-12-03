import { describe, it, expect } from 'vitest';
import { simulateBaghouse } from './baghouseService';

describe('baghouseService', () => {
  it('computes air-to-cloth ratio and total pressure drop', async () => {
    const res = await simulateBaghouse({
      gas_flow_m3_min: 450,
      filter_cloth_area_m2: 300,
      dust_loading_g_m3: 12,
      cycle_time_min: 20,
      specific_cake_resistance_k2: 45000,
    });
    expect(res.air_to_cloth_ratio_m_min).toBe(1.5);
    expect(res.total_pressure_drop_pa).toBeGreaterThan(250);
  });
});
