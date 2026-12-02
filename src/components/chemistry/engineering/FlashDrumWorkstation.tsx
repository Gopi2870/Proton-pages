import React, { useState } from 'react';
import { flashDrumService } from '../../../services/flashDrumService';
import type { FlashDrumRequest, FlashDrumResponse } from '../../../types/flashDrum';

export const FlashDrumWorkstation: React.FC = () => {
  const [form, setForm] = useState<FlashDrumRequest>({
    feed_flow_mol_s: 100,
    components: [
      { name: 'Propane', z_feed: 0.3, k_value: 3.2 },
      { name: 'n-Butane', z_feed: 0.45, k_value: 1.15 },
      { name: 'n-Pentane', z_feed: 0.25, k_value: 0.42 },
    ],
  });

  const [result, setResult] = useState<FlashDrumResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const data = await flashDrumService.simulate(form);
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
            Flash Drum &amp; Rachford-Rice Multicomponent VLE Lab
          </h2>
          <p className="text-sm text-[#2C302E]/75">
            Newton-Raphson Rachford-Rice vapor-liquid equilibrium solver for multicomponent hydrocarbon mixtures.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60"
        >
          {loading ? 'Simulating...' : 'Run Flash Drum'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-medium">Feed Flow F (mol/s)</span>
          <input
            type="number"
            value={form.feed_flow_mol_s}
            onChange={(e) => setForm({ ...form, feed_flow_mol_s: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Vapor Fraction (V/F)</div>
            <div className="text-2xl font-bold mt-1">{result.vapor_fraction_v_f}</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Vapor Flow (V)</div>
            <div className="text-2xl font-bold mt-1">{result.vapor_flow_mol_s} mol/s</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Liquid Flow (L)</div>
            <div className="text-2xl font-bold mt-1">{result.liquid_flow_mol_s} mol/s</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Phase State</div>
            <div className="text-xl font-bold mt-1">{result.phase_state}</div>
          </div>
        </div>
      )}
    </div>
  );
};
