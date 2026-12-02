import React, { useState } from 'react';
import { ionExchangeService } from '../../../services/ionExchangeService';
import type { IonExchangeRequest, IonExchangeResponse } from '../../../types/ionExchange';

export const IonExchangeWorkstation: React.FC = () => {
  const [form, setForm] = useState<IonExchangeRequest>({
    resin_capacity_eq_l: 1.9,
    bed_volume_l: 50,
    flow_rate_l_min: 10,
    inlet_hardness_eq_l: 0.008,
    thomas_k_l_eq_min: 0.8,
  });
  const [result, setResult] = useState<IonExchangeResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      setResult(await ionExchangeService.simulate(form));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 p-6 bg-[#FDF8F5] text-[#2C302E] rounded-xl border border-[#8B572A]/20">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#8B572A]/20 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-[#2C302E]">Ion-Exchange Column &amp; Thomas Breakthrough Lab</h2>
          <p className="text-sm text-[#2C302E]/75">Resin capacity, stoichiometric exhaustion time, and 5% breakthrough bed volumes.</p>
        </div>
        <button type="button" onClick={handleRun} disabled={loading} className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60">
          {loading ? 'Simulating...' : 'Run Ion Exchange'}
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm"><span className="font-medium">Bed Volume (L)</span><input type="number" value={form.bed_volume_l} onChange={(e) => setForm({ ...form, bed_volume_l: Number(e.target.value) })} className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2" /></label>
        <label className="block text-sm"><span className="font-medium">Flow Rate (L/min)</span><input type="number" value={form.flow_rate_l_min} onChange={(e) => setForm({ ...form, flow_rate_l_min: Number(e.target.value) })} className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2" /></label>
        <label className="block text-sm"><span className="font-medium">Resin Capacity (eq/L)</span><input type="number" step="0.1" value={form.resin_capacity_eq_l} onChange={(e) => setForm({ ...form, resin_capacity_eq_l: Number(e.target.value) })} className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2" /></label>
      </div>
      {result && (
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20"><div className="text-xs uppercase text-[#8B572A] font-semibold">5% Breakthrough</div><div className="text-2xl font-bold mt-1">{result.breakthrough_time_5pct_min} min</div></div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20"><div className="text-xs uppercase text-[#8B572A] font-semibold">Stoich Time</div><div className="text-2xl font-bold mt-1">{result.stoichiometric_time_min} min</div></div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20"><div className="text-xs uppercase text-[#8B572A] font-semibold">Bed Volumes</div><div className="text-2xl font-bold mt-1">{result.bed_volumes_treated} BV</div></div>
        </div>
      )}
    </div>
  );
};
