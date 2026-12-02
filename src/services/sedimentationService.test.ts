import { describe, expect, it } from 'vitest';
import { sedimentationService } from './sedimentationService';

describe('sedimentationService', () => {
  it('simulates Coe-Clevenger thickener area and flux via fallback', async () => {
    const res = await sedimentationService.simulate({
      feed_flow_m3_h: 120,
      feed_conc_kg_m3: 40,
      underflow_conc_kg_m3: 280,
      stokes_velocity_m_h: 3.5,
      richardson_zaki_n: 4.65,
      solid_density_kg_m3: 2600,
    });

    expect(res.required_thickener_area_m2).toBeGreaterThan(0);
    expect(res.thickener_diameter_m).toBeGreaterThan(0);
    expect(res.overflow_rate_m3_h + res.underflow_rate_m3_h).toBeCloseTo(120, 1);
    expect(res.curve.length).toBe(12);
  });
});
