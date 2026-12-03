import { describe, it, expect } from 'vitest';
import { simulateBallMill } from './ballMillService';

describe('ballMillService', () => {
  it('computes Bond specific energy and mill power', async () => {
    const res = await simulateBallMill({
      bond_work_index_kwh_t: 14.5,
      feed_p80_um: 12000,
      product_p80_um: 150,
      throughput_tph: 120,
      mill_efficiency: 0.9,
    });
    expect(res.specific_energy_kwh_t).toBeGreaterThan(0);
    expect(res.motor_power_kw).toBeGreaterThan(res.shaft_power_kw);
    expect(res.reduction_ratio).toBe(80);
  });
});
