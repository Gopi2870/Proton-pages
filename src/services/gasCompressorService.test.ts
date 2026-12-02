import { describe, expect, it } from 'vitest';
import { gasCompressorService } from './gasCompressorService';

describe('gasCompressorService', () => {
  it('simulates multistage gas compression power savings via fallback', async () => {
    const res = await gasCompressorService.simulate({
      suction_pressure_bar: 1,
      discharge_pressure_bar: 12,
      suction_temp_c: 25,
      heat_capacity_ratio_k: 1.4,
      molar_flow_mol_s: 20,
      isentropic_efficiency: 0.78,
      num_stages: 2,
    });

    expect(res.compression_ratio_total).toBe(12);
    expect(res.multistage_power_kw).toBeLessThan(res.single_stage_power_kw);
    expect(res.power_savings_pct).toBeGreaterThan(10);
    expect(res.stages.length).toBe(2);
  });
});
