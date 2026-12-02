import { describe, expect, it } from 'vitest';
import {
  processControlService,
  simulateProcessControlFallback,
} from './processControlService';

describe('processControlService', () => {
  it('simulates IMC PID step response via fallback', async () => {
    const res = await processControlService.simulate({
      tuning_rule: 'imc',
      process_gain_kp: 1.5,
      time_constant_tau_s: 30,
      dead_time_theta_s: 6,
      setpoint_step: 10,
      sim_duration_s: 180,
      manual_kc: 1.2,
      manual_tau_i_s: 25,
      manual_tau_d_s: 2,
    });

    expect(res.kc).toBeGreaterThan(0);
    expect(res.overshoot_pct).toBeLessThan(15);
    expect(res.trajectory.length).toBeGreaterThanOrEqual(20);
  });

  it('computes higher controller gain for Ziegler-Nichols than IMC', () => {
    const base = {
      process_gain_kp: 1.5,
      time_constant_tau_s: 30,
      dead_time_theta_s: 6,
      setpoint_step: 10,
      sim_duration_s: 180,
      manual_kc: 1.2,
      manual_tau_i_s: 25,
      manual_tau_d_s: 2,
    };
    const imc = simulateProcessControlFallback({ ...base, tuning_rule: 'imc' });
    const zn = simulateProcessControlFallback({ ...base, tuning_rule: 'ziegler_nichols' });
    expect(zn.kc).toBeGreaterThan(imc.kc);
  });
});
