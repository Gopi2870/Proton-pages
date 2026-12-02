import { describe, expect, it } from 'vitest';
import {
  cycloneSeparatorService,
  simulateCycloneSeparatorFallback,
} from './cycloneSeparatorService';

describe('cycloneSeparatorService', () => {
  it('simulates Lapple cyclone cut diameter and grade curve via fallback', async () => {
    const res = await cycloneSeparatorService.simulate({
      cyclone_diameter_m: 0.6,
      inlet_velocity_ms: 18,
      particle_density_kgm3: 2400,
      gas_density_kgm3: 1.2,
      gas_viscosity_pas: 1.85e-5,
      effective_turns_ne: 5,
      target_particle_um: 10,
    });

    expect(res.cut_diameter_um).toBeGreaterThan(0.5);
    expect(res.target_efficiency_pct).toBeGreaterThan(50);
    expect(res.grade_curve.length).toBe(12);
  });

  it('reduces cut diameter at higher inlet velocity', () => {
    const base = {
      cyclone_diameter_m: 0.6,
      particle_density_kgm3: 2400,
      gas_density_kgm3: 1.2,
      gas_viscosity_pas: 1.85e-5,
      effective_turns_ne: 5,
      target_particle_um: 10,
    };
    const lowV = simulateCycloneSeparatorFallback({ ...base, inlet_velocity_ms: 10 });
    const highV = simulateCycloneSeparatorFallback({ ...base, inlet_velocity_ms: 25 });
    expect(highV.cut_diameter_um).toBeLessThan(lowV.cut_diameter_um);
    expect(highV.pressure_drop_pa).toBeGreaterThan(lowV.pressure_drop_pa);
  });
});
