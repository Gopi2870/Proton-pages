import { describe, it, expect } from 'vitest';
import { simulateControlValve } from './controlValveService';

describe('controlValveService', () => {
  it('computes Cv, Kv, and inherent valve characteristics', async () => {
    const res = await simulateControlValve({
      flow_rate_m3_h: 40,
      pressure_drop_bar: 1.5,
      specific_gravity: 1.0,
      valve_opening_pct: 70,
      rangeability_r: 50,
    });
    expect(res.required_cv_gpm).toBeGreaterThan(res.required_kv_m3_h);
    expect(res.equal_pct_flow_fraction).toBeLessThan(res.linear_flow_fraction);
  });
});
