import { describe, expect, it } from 'vitest';
import { fluidizedBedService, simulateFluidizedBedFallback } from './fluidizedBedService';

describe('fluidizedBedService', () => {
  it('simulates fluidized bed hydrodynamics via fallback', async () => {
    const res = await fluidizedBedService.simulate({
      particle_diameter_m: 0.0004,
      particle_density_kgm3: 2500,
      gas_density_kgm3: 1.2,
      gas_viscosity_pas: 1.8e-5,
      void_fraction_mf: 0.45,
      static_bed_height_m: 0.8,
      superficial_velocity_ms: 0.35,
    });

    expect(res.u_mf_ms).toBeGreaterThan(0);
    expect(res.u_terminal_ms).toBeGreaterThan(res.u_mf_ms);
    expect(res.operating_regime).toContain('Fluidized Bed');
    expect(res.curve.length).toBe(15);
  });

  it('detects fixed bed regime below U_mf', () => {
    const res = simulateFluidizedBedFallback({
      particle_diameter_m: 0.0004,
      particle_density_kgm3: 2500,
      gas_density_kgm3: 1.2,
      gas_viscosity_pas: 1.8e-5,
      void_fraction_mf: 0.45,
      static_bed_height_m: 0.8,
      superficial_velocity_ms: 0.01,
    });
    expect(res.operating_regime).toContain('Fixed Bed');
    expect(res.expanded_bed_height_m).toBe(0.8);
  });
});
