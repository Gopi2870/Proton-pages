import { describe, it, expect } from 'vitest';
import { simulateBeltConveyor } from './beltConveyorService';

describe('beltConveyorService', () => {
  it('computes CEMA shaft power, motor power, and belt tension', async () => {
    const res = await simulateBeltConveyor({
      mass_flow_tph: 450,
      conveyor_length_m: 180,
      lift_height_m: 18,
      belt_speed_m_s: 2.5,
      friction_factor_f: 0.022,
      drive_efficiency: 0.92,
    });
    expect(res.total_shaft_power_kw).toBeGreaterThan(0);
    expect(res.motor_power_kw).toBeGreaterThan(res.total_shaft_power_kw);
    expect(res.effective_belt_tension_kn).toBeGreaterThan(0);
  });
});
