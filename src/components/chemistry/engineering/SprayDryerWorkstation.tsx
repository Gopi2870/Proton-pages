import React, { useState } from 'react';
import { sprayDryerService } from '../../../services/sprayDryerService';
import type { SprayDryerRequest, SprayDryerResponse } from '../../../types/sprayDryer';

export const SprayDryerWorkstation: React.FC = () => {
  const [form, setForm] = useState<SprayDryerRequest>({
    inlet_air_temp_c: 180,
    outlet_air_temp_c: 85,
    feed_rate_kg_h: 200,
    feed_solids_frac: 0.25,
    droplet_diameter_um: 80,
  });
  const [result, setResult] = useState<SprayDryerResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      setResult(await sprayDryerService.simulate(form));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 p-6 bg-[#FDF8F5] text-[#2C302E] rounded-xl border border-[#8B572A]/20">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#8B572A]/20 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-[#2C302E]">Spray Dryer &amp; Droplet Evaporation Lab</h2>
          <p className="text-sm text-[#2C302E]/75">Thermal efficiency, d&sup2;-law droplet evaporation time, and air mass flow.</p>
        </div>
        <button type="button" onClick={handleRun} disabled={loading} className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60">
          {loading ? 'Simulating...' : 'Run Spray Dryer'}
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm"><span className="font-medium">Inlet Air (&deg;C)</span><input type="number" value={form.inlet_air_temp_c} onChange={(e) => setForm({ ...form, inlet_air_temp_c: Number(e.target.value) })} className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2" /></label>
        <label className="block text-sm"><span className="font-medium">Feed Rate (kg/h)</span><input type="number" value={form.feed_rate_kg_h} onChange={(e) => setForm({ ...form, feed_rate_kg_h: Number(e.target.value) })} className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2" /></label>
        <label className="block text-sm"><span className="font-medium">Droplet (&mu;m)</span><input type="number" value={form.droplet_diameter_um} onChange={(e) => setForm({ ...form, droplet_diameter_um: Number(e.target.value) })} className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2" /></label>
      </div>
      {result && (
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20"><div className="text-xs uppercase text-[#8B572A] font-semibold">Evaporation</div><div className="text-2xl font-bold mt-1">{result.evaporation_rate_kg_h} kg/h</div></div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20"><div className="text-xs uppercase text-[#8B572A] font-semibold">Thermal Eff</div><div className="text-2xl font-bold mt-1">{result.thermal_efficiency_pct}%</div></div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20"><div className="text-xs uppercase text-[#8B572A] font-semibold">Droplet Evap</div><div className="text-2xl font-bold mt-1">{result.droplet_evap_time_s} s</div></div>
        </div>
      )}
    </div>
  );
};
