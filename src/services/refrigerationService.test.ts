import { describe, it, expect } from 'vitest';
import { simulateRefrigeration } from './refrigerationService';

describe('refrigerationService', () => {
  it('computes Carnot COP, actual COP, and compressor power', async () => {
    const res = await simulateRefrigeration({
      evaporator_temp_c: -10,
      condenser_temp_c: 40,
      cooling_load_kw: 50,
      carnot_fraction: 0.62,
    });
    expect(res.carnot_cop).toBeGreaterThan(res.actual_cop);
    expect(res.compressor_power_kw).toBeGreaterThan(0);
    expect(res.tons_of_refrigeration).toBeGreaterThan(10);
  });
});
