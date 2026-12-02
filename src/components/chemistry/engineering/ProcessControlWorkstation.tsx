import React, { useState } from 'react';
import { processControlService } from '../../../services/processControlService';
import type {
  ProcessControlRequest,
  ProcessControlResponse,
  TuningRule,
} from '../../../types/processControl';

export const ProcessControlWorkstation: React.FC = () => {
  const [form, setForm] = useState<ProcessControlRequest>({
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

  const [result, setResult] = useState<ProcessControlResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const data = await processControlService.simulate(form);
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 p-6 bg-[#FDF8F5] text-[#2C302E] rounded-xl border border-[#8B572A]/20">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#8B572A]/20 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-[#2C302E]">
            Process Control &amp; PID Loop Tuning Lab
          </h2>
          <p className="text-sm text-[#2C302E]/75">
            FOPDT closed-loop step response, IMC / Ziegler-Nichols tuning, and IAE / ITAE performance metrics.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60"
        >
          {loading ? 'Simulating...' : 'Run PID Simulation'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-medium">Tuning Rule</span>
          <select
            value={form.tuning_rule}
            onChange={(e) => setForm({ ...form, tuning_rule: e.target.value as TuningRule })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          >
            <option value="imc">IMC (Internal Model Control)</option>
            <option value="ziegler_nichols">Ziegler-Nichols</option>
            <option value="manual">Manual PID</option>
          </select>
        </label>

        <label className="block text-sm">
          <span className="font-medium">Process Gain K_p</span>
          <input
            type="number"
            step="0.1"
            value={form.process_gain_kp}
            onChange={(e) => setForm({ ...form, process_gain_kp: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Time Constant &tau; (s)</span>
          <input
            type="number"
            value={form.time_constant_tau_s}
            onChange={(e) => setForm({ ...form, time_constant_tau_s: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Dead Time &theta; (s)</span>
          <input
            type="number"
            value={form.dead_time_theta_s}
            onChange={(e) => setForm({ ...form, dead_time_theta_s: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Setpoint Step</span>
          <input
            type="number"
            value={form.setpoint_step}
            onChange={(e) => setForm({ ...form, setpoint_step: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Duration (s)</span>
          <input
            type="number"
            value={form.sim_duration_s}
            onChange={(e) => setForm({ ...form, sim_duration_s: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Controller Gain K_c</div>
            <div className="text-2xl font-bold mt-1">{result.kc}</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Overshoot</div>
            <div className="text-2xl font-bold mt-1">{result.overshoot_pct}%</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Settling Time</div>
            <div className="text-2xl font-bold mt-1">{result.settling_time_s} s</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">IAE</div>
            <div className="text-2xl font-bold mt-1">{result.iae}</div>
          </div>
        </div>
      )}
    </div>
  );
};
