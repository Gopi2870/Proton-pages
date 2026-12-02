import React, { useState } from 'react';
import { evaporatorDesignService } from '../../../services/evaporatorDesignService';
import type { EvaporatorRequest, EvaporatorResponse } from '../../../types/evaporatorDesign';

export const EvaporatorDesignWorkstation: React.FC = () => {
  const [form, setForm] = useState<EvaporatorRequest>({
    feed_flow_kg_h: 10000,
    feed_solids_frac: 0.1,
    product_solids_frac: 0.5,
    num_effects: 3,
    steam_temp_c: 135,
    condenser_temp_c: 55,
    overall_u_w_m2_k: 1800,
  });

  const [result, setResult] = useState<EvaporatorResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const data = await evaporatorDesignService.simulate(form);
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
            Multiple-Effect Evaporator &amp; BPE Lab
          </h2>
          <p className="text-sm text-[#2C302E]/75">
            Steam economy, boiling point elevation, evaporation capacity, and heat-transfer area per effect.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60"
        >
          {loading ? 'Simulating...' : 'Run Evaporator'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-medium">Feed Flow (kg/h)</span>
          <input
            type="number"
            value={form.feed_flow_kg_h}
            onChange={(e) => setForm({ ...form, feed_flow_kg_h: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Product Solids Frac (x_p)</span>
          <input
            type="number"
            step="0.05"
            value={form.product_solids_frac}
            onChange={(e) => setForm({ ...form, product_solids_frac: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Number of Effects (N)</span>
          <input
            type="number"
            min={1}
            max={6}
            value={form.num_effects}
            onChange={(e) => setForm({ ...form, num_effects: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Steam Economy</div>
            <div className="text-2xl font-bold mt-1">{result.steam_economy}</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Total Evaporation</div>
            <div className="text-2xl font-bold mt-1">{result.total_evaporation_kg_h} kg/h</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Steam Required</div>
            <div className="text-2xl font-bold mt-1">{result.steam_consumption_kg_h} kg/h</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Area / Effect</div>
            <div className="text-2xl font-bold mt-1">{result.area_per_effect_m2} m&sup2;</div>
          </div>
        </div>
      )}
    </div>
  );
};
