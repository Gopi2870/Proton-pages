import React, { useState } from 'react';
import { gasCompressorService } from '../../../services/gasCompressorService';
import type { GasCompressorRequest, GasCompressorResponse } from '../../../types/gasCompressor';

export const GasCompressorWorkstation: React.FC = () => {
  const [form, setForm] = useState<GasCompressorRequest>({
    suction_pressure_bar: 1,
    discharge_pressure_bar: 12,
    suction_temp_c: 25,
    heat_capacity_ratio_k: 1.4,
    molar_flow_mol_s: 20,
    isentropic_efficiency: 0.78,
    num_stages: 2,
  });

  const [result, setResult] = useState<GasCompressorResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const data = await gasCompressorService.simulate(form);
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
            Isentropic &amp; Multistage Gas Compressor Lab
          </h2>
          <p className="text-sm text-[#2C302E]/75">
            Isentropic compression work, intercooled multistage power savings, and discharge temperature.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60"
        >
          {loading ? 'Simulating...' : 'Run Compressor'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-medium">Suction Pressure P₁ (bar)</span>
          <input
            type="number"
            step="0.5"
            value={form.suction_pressure_bar}
            onChange={(e) => setForm({ ...form, suction_pressure_bar: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Discharge Pressure P₂ (bar)</span>
          <input
            type="number"
            step="0.5"
            value={form.discharge_pressure_bar}
            onChange={(e) => setForm({ ...form, discharge_pressure_bar: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Stages (with Intercooling)</span>
          <input
            type="number"
            min={1}
            max={6}
            value={form.num_stages}
            onChange={(e) => setForm({ ...form, num_stages: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Multistage Power</div>
            <div className="text-2xl font-bold mt-1">{result.multistage_power_kw} kW</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Single-Stage Power</div>
            <div className="text-2xl font-bold mt-1">{result.single_stage_power_kw} kW</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Power Savings</div>
            <div className="text-2xl font-bold mt-1">{result.power_savings_pct}%</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Discharge Temp</div>
            <div className="text-2xl font-bold mt-1">{result.discharge_temp_c} &deg;C</div>
          </div>
        </div>
      )}
    </div>
  );
};
