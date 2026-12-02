import { describe, expect, it } from 'vitest';
import { flowMeterService, simulateFlowMeterFallback } from './flowMeterService';

describe('flowMeterService', () => {
  it('simulates orifice flowmeter via fallback', async () => {
    const res = await flowMeterService.simulate({
      meter_type: 'orifice',
      pipe_diameter_m: 0.15,
      throat_diameter_m: 0.075,
      pressure_drop_pa: 25000,
      fluid_density_kgm3: 998,
    });

    expect(res.beta_ratio).toBe(0.5);
    expect(res.volumetric_flow_l_s).toBeGreaterThan(0);
    expect(res.curve.length).toBe(10);
  });

  it('shows lower permanent pressure loss for venturi than orifice', () => {
    const base = {
      pipe_diameter_m: 0.15,
      throat_diameter_m: 0.075,
      pressure_drop_pa: 25000,
      fluid_density_kgm3: 998,
    };
    const orifice = simulateFlowMeterFallback({ ...base, meter_type: 'orifice' });
    const venturi = simulateFlowMeterFallback({ ...base, meter_type: 'venturi' });
    expect(orifice.permanent_loss_pct).toBeGreaterThan(venturi.permanent_loss_pct);
  });
});
