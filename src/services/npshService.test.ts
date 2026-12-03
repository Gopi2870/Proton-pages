import { describe, it, expect } from 'vitest';
import { simulateNpsh } from './npshService';

describe('npshService', () => {
  it('computes NPSHa and cavitation margin', async () => {
    const res = await simulateNpsh({
      suction_pressure_kpa: 101.325,
      vapor_pressure_kpa: 7.38,
      static_suction_head_m: 2.5,
      suction_friction_loss_m: 1.2,
      fluid_density_kg_m3: 992,
      npsh_required_m: 3.5,
    });
    expect(res.npsh_available_m).toBeGreaterThan(3.5);
    expect(res.is_cavitating).toBe(false);
  });
});
