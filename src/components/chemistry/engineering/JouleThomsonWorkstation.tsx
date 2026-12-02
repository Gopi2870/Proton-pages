import React, { useState } from 'react';
import { jouleThomsonService } from '../../../services/jouleThomsonService';
import type { JouleThomsonRequest, JouleThomsonResponse, JtGas } from '../../../types/jouleThomson';

export const JouleThomsonWorkstation: React.FC = () => {
  const [form, setForm] = useState<JouleThomsonRequest>({
    gas: 'nitrogen',
    inlet_temp_c: 25,
    inlet_pressure_bar: 100,
    outlet_pressure_bar: 1,
  });
  const [result, setResult] = useState<JouleThomsonResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      setResult(await jouleThomsonService.simulate(form));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 p-6 bg-[#FDF8F5] text-[#2C302E] rounded-xl border border-[#8B572A]/20">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#8B572A]/20 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-[#2C302E]">Joule-Thomson Valve &amp; Isenthalpic Expansion Lab</h2>
          <p className="text-sm text-[#2C302E]/75">Joule-Thomson coefficient (&mu;_JT), inversion temperature, and cooling/heating regimes.</p>
        </div>
        <button type="button" onClick={handleRun} disabled={loading} className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60">
          {loading ? 'Simulating...' : 'Run Expansion'}
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm"><span className="font-medium">Gas</span><select value={form.gas} onChange={(e) => setForm({ ...form, gas: e.target.value as JtGas })} className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"><option value="nitrogen">Nitrogen</option><option value="methane">Methane</option><option value="carbon_dioxide">CO₂</option><option value="helium">Helium</option></select></label>
        <label className="block text-sm"><span className="font-medium">Inlet P (bar)</span><input type="number" value={form.inlet_pressure_bar} onChange={(e) => setForm({ ...form, inlet_pressure_bar: Number(e.target.value) })} className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2" /></label>
        <label className="block text-sm"><span className="font-medium">Inlet Temp (&deg;C)</span><input type="number" value={form.inlet_temp_c} onChange={(e) => setForm({ ...form, inlet_temp_c: Number(e.target.value) })} className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2" /></label>
      </div>
      {result && (
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20"><div className="text-xs uppercase text-[#8B572A] font-semibold">Outlet Temp</div><div className="text-2xl font-bold mt-1">{result.outlet_temp_c} &deg;C</div></div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20"><div className="text-xs uppercase text-[#8B572A] font-semibold">&mu;_JT</div><div className="text-2xl font-bold mt-1">{result.mu_jt_k_bar} K/bar</div></div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20"><div className="text-xs uppercase text-[#8B572A] font-semibold">Effect</div><div className="text-xl font-bold mt-1">{result.effect}</div></div>
        </div>
      )}
    </div>
  );
};
