import { describe, it, expect } from 'vitest';
import { simulateCompressor } from './compressorService';

describe('compressorService', () => {
  it('computes isentropic and actual outlet temperatures and shaft power', async () => {
    const res = await simulateCompressor({
      suction_pressure_bar: 1.013,
      discharge_pressure_bar: 6.0,
      suction_temp_c: 25,
      molar_flow_kmol_h: 50,
      gamma_cp_cv: 1.4,
      isentropic_efficiency: 0.78,
    });
    expect(res.compression_ratio).toBeGreaterThan(5);
    expect(res.actual_outlet_temp_c).toBeGreaterThan(res.isentropic_outlet_temp_c);
    expect(res.shaft_power_kw).toBeGreaterThan(0);
  });
});
