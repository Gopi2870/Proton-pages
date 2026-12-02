import type { EisSimulationRequest, EisSimulationResponse } from '../types/eisImpedance';

export const eisImpedanceService = {
  async simulate(req: EisSimulationRequest): Promise<EisSimulationResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/eis/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as EisSimulationResponse;
    } catch {
      const cdlF = req.cdl_uf * 1e-6;
      const fc = 1 / (2 * Math.PI * req.rct_ohm * cdlF);
      return {
        characteristic_freq_hz: Number(fc.toFixed(2)),
        semicircle_peak_neg_z_imag_ohm: Number((req.rct_ohm / 2).toFixed(2)),
        low_freq_z_real_ohm: Number((req.rs_ohm + req.rct_ohm).toFixed(2)),
        points: [
          {
            frequency_hz: req.freq_min_hz,
            z_real_ohm: req.rs_ohm + req.rct_ohm,
            z_imag_neg_ohm: 0,
            z_mag_ohm: req.rs_ohm + req.rct_ohm,
            phase_deg: 0,
          },
          {
            frequency_hz: req.freq_max_hz,
            z_real_ohm: req.rs_ohm,
            z_imag_neg_ohm: 0,
            z_mag_ohm: req.rs_ohm,
            phase_deg: 0,
          },
        ],
      };
    }
  },
};
