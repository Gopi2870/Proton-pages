import { describe, expect, it } from 'vitest';
import { jouleThomsonService } from './jouleThomsonService';

describe('jouleThomsonService', () => {
  it('simulates nitrogen cooling upon isenthalpic expansion', async () => {
    const res = await jouleThomsonService.simulate({
      gas: 'nitrogen',
      inlet_temp_c: 25,
      inlet_pressure_bar: 100,
      outlet_pressure_bar: 1,
    });
    expect(res.temp_change_c).toBeLessThan(0);
    expect(res.effect).toContain('Cooling');
  });
});
