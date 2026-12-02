import { describe, expect, it } from 'vitest';
import { polymerFloryService } from './polymerFloryService';

describe('polymerFloryService', () => {
  it('analyzes Flory-Huggins miscibility and MWD via fallback', async () => {
    const systems = await polymerFloryService.listSystems();
    expect(systems.length).toBeGreaterThanOrEqual(2);

    const res = await polymerFloryService.analyze({
      system_id: 'ps-cyclohexane',
      degree_of_polymerization: 1000,
      volume_fraction_polymer: 0.15,
      temperature_k: 320,
      schultz_z: 2.0,
    });
    expect(res.pdi).toBe(1.5);
    expect(res.mw_g_mol).toBeGreaterThan(res.mn_g_mol);
    expect(res.intrinsic_viscosity_ml_g).toBeGreaterThan(0);
  });
});
