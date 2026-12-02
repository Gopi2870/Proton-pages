import { describe, expect, it } from 'vitest';
import { rankineCycleService } from './rankineCycleService';

describe('rankineCycleService', () => {
  it('simulates steam Rankine cycle efficiency via fallback', async () => {
    const res = await rankineCycleService.simulate({
      boiler_pressure_bar: 60,
      turbine_inlet_temp_c: 480,
      condenser_pressure_bar: 0.1,
      turbine_efficiency: 0.85,
      pump_efficiency: 0.8,
      steam_mass_flow_kg_s: 15,
    });

    expect(res.thermal_efficiency_pct).toBeGreaterThan(20);
    expect(res.net_power_mw).toBeGreaterThan(0);
    expect(res.back_work_ratio_pct).toBeLessThan(5);
    expect(res.curve.length).toBe(8);
  });
});
