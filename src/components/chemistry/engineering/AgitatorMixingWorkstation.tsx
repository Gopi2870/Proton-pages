import React, { useState } from 'react';
import { agitatorMixingService } from '../../../services/agitatorMixingService';
import type { AgitatorMixingRequest, AgitatorMixingResponse } from '../../../types/agitatorMixing';

export const AgitatorMixingWorkstation: React.FC = () => {
  const [form, setForm] = useState<AgitatorMixingRequest>({
    impeller_diameter_m: 0.45,
    impeller_speed_rpm: 120,
    fluid_density_kgm3: 1020,
    fluid_viscosity_pas: 0.005,
    tank_volume_m3: 5,
  });
  const [result, setResult] = useState<AgitatorMixingResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      setResult(await agitatorMixingService.simulate(form));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 p-6 bg-[#FDF8F5] text-[#2C302E] rounded-xl border border-[#8B572A]/20">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#8B572A]/20 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-[#2C302E]">Stirred-Tank Mixing &amp; Rushton Turbine Lab</h2>
          <p className="text-sm text-[#2C302E]/75">Impeller Reynolds number, power number (N_p), shaft power, and P/V scale-up.</p>
        </div>
        <button type="button" onClick={handleRun} disabled={loading} className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60">
          {loading ? 'Simulating...' : 'Run Mixing'}
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-medium">Impeller Diameter D (m)</span>
          <input type="number" step="0.05" value={form.impeller_diameter_m} onChange={(e) => setForm({ ...form, impeller_diameter_m: Number(e.target.value) })} className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2" />
        </label>
        <label className="block text-sm">
          <span className="font-medium">Speed (RPM)</span>
          <input type="number" step="10" value={form.impeller_speed_rpm} onChange={(e) => setForm({ ...form, impeller_speed_rpm: Number(e.target.value) })} className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2" />
        </label>
        <label className="block text-sm">
          <span className="font-medium">Tank Volume (m&sup3;)</span>
          <input type="number" step="0.5" value={form.tank_volume_m3} onChange={(e) => setForm({ ...form, tank_volume_m3: Number(e.target.value) })} className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2" />
        </label>
      </div>
      {result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20"><div className="text-xs uppercase text-[#8B572A] font-semibold">Shaft Power</div><div className="text-2xl font-bold mt-1">{result.shaft_power_kw} kW</div></div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20"><div className="text-xs uppercase text-[#8B572A] font-semibold">P/V</div><div className="text-2xl font-bold mt-1">{result.power_per_volume_kw_m3} kW/m&sup3;</div></div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20"><div className="text-xs uppercase text-[#8B572A] font-semibold">Re_impeller</div><div className="text-2xl font-bold mt-1">{result.reynolds_impeller}</div></div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20"><div className="text-xs uppercase text-[#8B572A] font-semibold">Power Number</div><div className="text-2xl font-bold mt-1">{result.power_number_np}</div></div>
        </div>
      )}
    </div>
  );
};
