import { describe, expect, it } from 'vitest';
import {
  rotaryFiltrationService,
  simulateRotaryFiltrationFallback,
} from './rotaryFiltrationService';

describe('rotaryFiltrationService', () => {
  it('simulates rotary drum filtration via fallback', async () => {
    const res = await rotaryFiltrationService.simulate({
      pressure_drop_pa: 65000,
      slurry_conc_kg_m3: 45,
      filtrate_viscosity_pas: 0.001,
      alpha_0: 1.2e10,
      compressibility_s: 0.35,
      medium_resistance_rm: 2.5e10,
      drum_area_m2: 12,
      submergence_fraction: 0.35,
      drum_speed_rpm: 0.5,
    });

    expect(res.cycle_time_s).toBe(120);
    expect(res.filtrate_rate_m3_h).toBeGreaterThan(0);
    expect(res.dry_cake_rate_kg_h).toBeGreaterThan(0);
    expect(res.curve.length).toBe(12);
  });

  it('increases filtrate rate at higher pressure drop', () => {
    const base = {
      slurry_conc_kg_m3: 45,
      filtrate_viscosity_pas: 0.001,
      alpha_0: 1.2e10,
      compressibility_s: 0.35,
      medium_resistance_rm: 2.5e10,
      drum_area_m2: 12,
      submergence_fraction: 0.35,
      drum_speed_rpm: 0.5,
    };
    const lowP = simulateRotaryFiltrationFallback({ ...base, pressure_drop_pa: 30000 });
    const highP = simulateRotaryFiltrationFallback({ ...base, pressure_drop_pa: 90000 });
    expect(highP.filtrate_rate_m3_h).toBeGreaterThan(lowP.filtrate_rate_m3_h);
  });
});
