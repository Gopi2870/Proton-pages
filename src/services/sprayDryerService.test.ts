import { describe, expect, it } from 'vitest';
import { sprayDryerService } from './sprayDryerService';

describe('sprayDryerService', () => {
  it('simulates spray dryer evaporation via fallback', async () => {
    const res = await sprayDryerService.simulate({
      inlet_air_temp_c: 180,
      outlet_air_temp_c: 85,
      feed_rate_kg_h: 200,
      feed_solids_frac: 0.25,
      droplet_diameter_um: 80,
    });
    expect(res.evaporation_rate_kg_h).toBe(150);
    expect(res.powder_rate_kg_h).toBe(50);
  });
});
