import { describe, expect, it } from 'vitest';
import { computeEffectivenessFactor, packedBedReactorService, simulatePackedBedFallback } from './packedBedReactorService';

describe('packedBedReactorService', () => {
  it('computes spherical and slab effectiveness factors accurately', () => {
    expect(computeEffectivenessFactor(0.05, 'sphere')).toBeGreaterThan(0.99);
    expect(computeEffectivenessFactor(1.0, 'slab')).toBeCloseTo(Math.tanh(1.0), 4);
  });

  it('simulates packed-bed reactor pressure drop and conversion via fallback', async () => {
    const res = await packedBedReactorService.simulate({
      geometry: 'sphere',
      rate_constant_k: 0.15,
      effective_diffusivity_de: 2.5e-6,
      pellet_radius_m: 0.003,
      bed_void_fraction: 0.42,
      superficial_velocity_ms: 0.8,
      fluid_density_kgm3: 1.18,
      fluid_viscosity_pas: 1.85e-5,
      bed_length_m: 2.5,
      inlet_pressure_pa: 202650,
      observed_rate_mol_m3_s: 1.2,
      bulk_concentration_mol_m3: 40,
    });

    expect(res.thiele_modulus).toBeGreaterThan(0);
    expect(res.effectiveness_factor).toBeLessThanOrEqual(1);
    expect(res.ergun_dp_dl_pa_m).toBeGreaterThan(0);
    expect(res.axial_profile.length).toBe(26);
    expect(res.effectiveness_curve.length).toBe(13);
  });

  it('diagnoses kinetic vs diffusion control with Weisz-Prater criterion', () => {
    const res = simulatePackedBedFallback({
      geometry: 'sphere',
      rate_constant_k: 0.1,
      effective_diffusivity_de: 1e-5,
      pellet_radius_m: 0.001,
      bed_void_fraction: 0.45,
      superficial_velocity_ms: 0.5,
      fluid_density_kgm3: 1.2,
      fluid_viscosity_pas: 1.8e-5,
      bed_length_m: 1.5,
      inlet_pressure_pa: 101325,
      observed_rate_mol_m3_s: 0.5,
      bulk_concentration_mol_m3: 50,
    });
    expect(res.weisz_prater_cwp).toBeLessThan(0.3);
    expect(res.regime).toContain('Kinetic Control');
  });
});
