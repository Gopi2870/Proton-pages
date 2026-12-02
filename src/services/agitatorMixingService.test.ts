import { describe, expect, it } from 'vitest';
import { agitatorMixingService } from './agitatorMixingService';

describe('agitatorMixingService', () => {
  it('simulates Rushton turbine mixing power via fallback', async () => {
    const res = await agitatorMixingService.simulate({
      impeller_diameter_m: 0.45,
      impeller_speed_rpm: 120,
      fluid_density_kgm3: 1020,
      fluid_viscosity_pas: 0.005,
      tank_volume_m3: 5,
    });
    expect(res.power_number_np).toBe(5);
    expect(res.shaft_power_kw).toBeGreaterThan(0);
    expect(res.curve.length).toBe(8);
  });
});
