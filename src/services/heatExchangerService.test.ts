import { describe, expect, it } from 'vitest';
import { heatExchangerService } from './heatExchangerService';

describe('heatExchangerService', () => {
  it('computes counterflow heat exchanger duty and effectiveness via fallback', async () => {
    const res = await heatExchangerService.design({
      flow_arrangement: 'counterflow',
      t_hot_in_k: 420,
      t_cold_in_k: 295,
      c_hot_w_k: 2500,
      c_cold_w_k: 3200,
      u_w_m2k: 450,
      area_m2: 8.5,
    });
    expect(res.q_duty_kw).toBeGreaterThan(0);
    expect(res.effectiveness).toBeGreaterThan(0.5);
  });
});
