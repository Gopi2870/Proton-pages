import React, { useState } from 'react';
import { pipeFlowService } from '../../../services/pipeFlowService';
import type { PipeFlowRequest, PipeFlowResponse } from '../../../types/pipeFlow';

export const PipeFlowWorkstation: React.FC = () => {
  const [form, setForm] = useState<PipeFlowRequest>({
    pipe_diameter_m: 0.1,
    pipe_length_m: 150,
    roughness_m: 4.5e-5,
    volumetric_flow_m3_s: 0.02,
    fluid_density_kgm3: 998,
    fluid_viscosity_pas: 0.001,
    pump_efficiency: 0.75,
  });

  const [result, setResult] = useState<PipeFlowResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const data = await pipeFlowService.simulate(form);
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
            Pipe Flow &amp; Darcy-Weisbach Friction / Pump Head Lab
          </h2>
          <p className="text-sm text-[#2C302E]/75">
            Haaland Colebrook-White friction factor, Reynolds regime, head loss, and pump shaft power.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60"
        >
          {loading ? 'Simulating...' : 'Run Pipe Flow'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-medium">Pipe Diameter D (m)</span>
          <input
            type="number"
            step="0.01"
            value={form.pipe_diameter_m}
            onChange={(e) => setForm({ ...form, pipe_diameter_m: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Pipe Length L (m)</span>
          <input
            type="number"
            value={form.pipe_length_m}
            onChange={(e) => setForm({ ...form, pipe_length_m: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Flow Rate Q (m&sup3;/s)</span>
          <input
            type="number"
            step="0.005"
            value={form.volumetric_flow_m3_s}
            onChange={(e) => setForm({ ...form, volumetric_flow_m3_s: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Reynolds (Re)</div>
            <div className="text-2xl font-bold mt-1">{result.reynolds_number}</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Friction Factor (f)</div>
            <div className="text-2xl font-bold mt-1">{result.friction_factor_f}</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Head Loss (h_f)</div>
            <div className="text-2xl font-bold mt-1">{result.head_loss_m} m</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Pump Power</div>
            <div className="text-2xl font-bold mt-1">{result.pump_power_kw} kW</div>
          </div>
        </div>
      )}
    </div>
  );
};
