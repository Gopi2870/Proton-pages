import { describe, expect, it } from 'vitest';
import { refrigerationCycleService } from './refrigerationCycleService';

describe('refrigerationCycleService', () => {
  it('simulates refrigeration COP and condenser duty via fallback', async () => {
    const res = await refrigerationCycleService.simulate({
      evaporator_temp_c: -10,
      condenser_temp_c: 40,
      cooling_load_kw: 35,
      compressor_efficiency: 0.72,
    });

    expect(res.cop_carnot).toBeGreaterThan(res.cop_actual);
    expect(res.compressor_power_kw).toBeGreaterThan(0);
    expect(res.condenser_heat_kw).toBeCloseTo(35 + res.compressor_power_kw, 1);
    expect(res.curve.length).toBe(8);
  });
});
