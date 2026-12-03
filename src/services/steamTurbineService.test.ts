import { describe, it, expect } from 'vitest';
import { simulateSteamTurbine } from './steamTurbineService';

describe('steamTurbineService', () => {
  it('computes turbine shaft power and Rankine thermal efficiency', async () => {
    const res = await simulateSteamTurbine({
      inlet_enthalpy_kj_kg: 3375,
      isentropic_exit_enthalpy_kj_kg: 2150,
      condensate_enthalpy_kj_kg: 191.8,
      steam_mass_flow_kg_s: 12,
      isentropic_efficiency: 0.84,
    });
    expect(res.shaft_power_mw).toBeGreaterThan(0);
    expect(res.rankine_thermal_efficiency).toBeGreaterThan(0.1);
  });
});
