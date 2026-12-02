import React, { useState } from 'react';
import { bioreactorMonodService } from '../../../services/bioreactorMonodService';
import type { BioreactorMonodRequest, BioreactorMonodResponse } from '../../../types/bioreactorMonod';

export const BioreactorMonodWorkstation: React.FC = () => {
  const [form, setForm] = useState<BioreactorMonodRequest>({
    mu_max_h_inv: 0.45,
    ks_g_l: 0.15,
    yield_yxs: 0.48,
    feed_substrate_s0_g_l: 20,
    dilution_rate_h_inv: 0.25,
  });

  const [result, setResult] = useState<BioreactorMonodResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const data = await bioreactorMonodService.simulate(form);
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
            Chemostat Bioreactor &amp; Monod Kinetics Lab
          </h2>
          <p className="text-sm text-[#2C302E]/75">
            Monod cell growth (&mu;_max, K_s), critical washout dilution rate (D_crit), and biomass productivity.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60"
        >
          {loading ? 'Simulating...' : 'Run Chemostat'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-medium">&mu;_max (h⁻¹)</span>
          <input
            type="number"
            step="0.05"
            value={form.mu_max_h_inv}
            onChange={(e) => setForm({ ...form, mu_max_h_inv: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Monod Constant K_s (g/L)</span>
          <input
            type="number"
            step="0.05"
            value={form.ks_g_l}
            onChange={(e) => setForm({ ...form, ks_g_l: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Dilution Rate D (h⁻¹)</span>
          <input
            type="number"
            step="0.02"
            value={form.dilution_rate_h_inv}
            onChange={(e) => setForm({ ...form, dilution_rate_h_inv: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Feed Substrate S₀ (g/L)</span>
          <input
            type="number"
            value={form.feed_substrate_s0_g_l}
            onChange={(e) => setForm({ ...form, feed_substrate_s0_g_l: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Yield Y_X/S</span>
          <input
            type="number"
            step="0.02"
            value={form.yield_yxs}
            onChange={(e) => setForm({ ...form, yield_yxs: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Biomass (X)</div>
            <div className="text-2xl font-bold mt-1">{result.steady_biomass_g_l} g/L</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Productivity (DX)</div>
            <div className="text-2xl font-bold mt-1">{result.biomass_productivity_g_l_h} g/L&middot;h</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">D_crit / D_opt</div>
            <div className="text-xl font-bold mt-1">{result.d_critical_h_inv} / {result.d_optimal_h_inv}</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Status</div>
            <div className="text-2xl font-bold mt-1">{result.washout ? 'Washout' : 'Steady'}</div>
          </div>
        </div>
      )}
    </div>
  );
};
