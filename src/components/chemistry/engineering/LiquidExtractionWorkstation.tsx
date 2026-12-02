import React, { useState } from 'react';
import { liquidExtractionService } from '../../../services/liquidExtractionService';
import type {
  LiquidExtractionRequest,
  LiquidExtractionResponse,
} from '../../../types/liquidExtraction';

export const LiquidExtractionWorkstation: React.FC = () => {
  const [form, setForm] = useState<LiquidExtractionRequest>({
    feed_flow_kg_s: 2.0,
    solvent_flow_kg_s: 1.5,
    distribution_coeff_m: 2.2,
    feed_solute_mass_frac: 0.12,
    solvent_inlet_mass_frac: 0.0,
    num_stages: 6,
  });

  const [result, setResult] = useState<LiquidExtractionResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const data = await liquidExtractionService.simulate(form);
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
            Liquid-Liquid Extraction &amp; Kremser Cascade Lab
          </h2>
          <p className="text-sm text-[#2C302E]/75">
            Counter-current mixer-settler cascade, extraction factor (E = mS/F), and stage-by-stage solute recovery.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60"
        >
          {loading ? 'Simulating...' : 'Run Extraction'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-medium">Feed Flow F (kg/s)</span>
          <input
            type="number"
            step="0.1"
            value={form.feed_flow_kg_s}
            onChange={(e) => setForm({ ...form, feed_flow_kg_s: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Solvent Flow S (kg/s)</span>
          <input
            type="number"
            step="0.1"
            value={form.solvent_flow_kg_s}
            onChange={(e) => setForm({ ...form, solvent_flow_kg_s: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Distribution Coeff (m)</span>
          <input
            type="number"
            step="0.1"
            value={form.distribution_coeff_m}
            onChange={(e) => setForm({ ...form, distribution_coeff_m: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Feed Solute Mass Frac (x₀)</span>
          <input
            type="number"
            step="0.01"
            value={form.feed_solute_mass_frac}
            onChange={(e) => setForm({ ...form, feed_solute_mass_frac: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Equilibrium Stages (N)</span>
          <input
            type="number"
            value={form.num_stages}
            onChange={(e) => setForm({ ...form, num_stages: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Extraction Factor (E)</div>
            <div className="text-2xl font-bold mt-1">{result.extraction_factor_e}</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Solute Recovery</div>
            <div className="text-2xl font-bold mt-1">{result.solute_recovery_pct}%</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Final Raffinate (x_N)</div>
            <div className="text-2xl font-bold mt-1">{result.final_raffinate_x}</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Final Extract (y₁)</div>
            <div className="text-2xl font-bold mt-1">{result.final_extract_y}</div>
          </div>
        </div>
      )}
    </div>
  );
};
