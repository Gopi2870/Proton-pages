import { describe, expect, it } from 'vitest';
import { trayDryerService } from './trayDryerService';

describe('trayDryerService', () => {
  it('simulates constant and falling-rate drying kinetics via fallback', async () => {
    const res = await trayDryerService.simulate({
      dry_solid_mass_kg: 50,
      drying_area_m2: 4,
      initial_moisture_x0: 0.35,
      critical_moisture_xc: 0.15,
      equilibrium_moisture_xstar: 0.02,
      final_moisture_xf: 0.04,
      constant_rate_nc_kg_m2_h: 1.8,
    });

    expect(res.constant_rate_time_h).toBeGreaterThan(0);
    expect(res.falling_rate_time_h).toBeGreaterThan(0);
    expect(res.water_removed_kg).toBeCloseTo(15.5, 1);
    expect(res.curve.length).toBe(13);
  });
});
