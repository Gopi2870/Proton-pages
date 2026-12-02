import { describe, expect, it } from 'vitest';
import { pipeFlowService, simulatePipeFlowFallback } from './pipeFlowService';

describe('pipeFlowService', () => {
  it('simulates turbulent Darcy-Weisbach pipe flow via fallback', async () => {
    const res = await pipeFlowService.simulate({
      pipe_diameter_m: 0.1,
      pipe_length_m: 150,
      roughness_m: 4.5e-5,
      volumetric_flow_m3_s: 0.02,
      fluid_density_kgm3: 998,
      fluid_viscosity_pas: 0.001,
      pump_efficiency: 0.75,
    });

    expect(res.flow_regime).toContain('Turbulent');
    expect(res.reynolds_number).toBeGreaterThan(100000);
    expect(res.head_loss_m).toBeGreaterThan(0);
    expect(res.curve.length).toBe(10);
  });

  it('detects laminar flow at low Reynolds number', () => {
    const res = simulatePipeFlowFallback({
      pipe_diameter_m: 0.02,
      pipe_length_m: 50,
      roughness_m: 4.5e-5,
      volumetric_flow_m3_s: 0.00001,
      fluid_density_kgm3: 998,
      fluid_viscosity_pas: 0.01,
      pump_efficiency: 0.75,
    });
    expect(res.flow_regime).toContain('Laminar');
    expect(res.friction_factor_f).toBeCloseTo(64 / res.reynolds_number, 2);
  });
});
