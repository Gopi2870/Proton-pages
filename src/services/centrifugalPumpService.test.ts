import { describe, it, expect } from 'vitest';
import { simulateCentrifugalPump } from './centrifugalPumpService';

describe('centrifugalPumpService', () => {
  it('computes affinity-scaled flow, head, and brake power', async () => {
    const res = await simulateCentrifugalPump({
      base_flow_m3_h: 120,
      base_head_m: 45,
      base_speed_rpm: 1450,
      target_speed_rpm: 1750,
      fluid_density_kg_m3: 1000,
      pump_efficiency: 0.78,
    });
    expect(res.scaled_flow_m3_h).toBeGreaterThan(120);
    expect(res.scaled_head_m).toBeGreaterThan(45);
    expect(res.brake_power_kw).toBeGreaterThan(res.hydraulic_power_kw);
  });
});
