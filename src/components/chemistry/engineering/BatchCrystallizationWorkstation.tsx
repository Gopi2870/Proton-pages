import React, { useState } from 'react';
import { batchCrystallizationService } from '../../../services/batchCrystallizationService';
import type {
  BatchCrystallizationRequest,
  BatchCrystallizationResponse,
  CoolingProfile,
} from '../../../types/batchCrystallization';

export const BatchCrystallizationWorkstation: React.FC = () => {
  const [form, setForm] = useState<BatchCrystallizationRequest>({
    cooling_profile: 'cubic',
    initial_temp_c: 70,
    final_temp_c: 15,
    batch_time_min: 120,
    initial_conc_kg_m3: 320,
    crystal_density_kg_m3: 1550,
    shape_factor_kv: 0.5236,
    nucleation_kb: 1.5e7,
    nucleation_order_b: 1.6,
    growth_kg_m_s: 8e-5,
    growth_order_g: 1.2,
    seed_mass_kg_m3: 2.0,
    seed_size_m: 5e-5,
  });

  const [result, setResult] = useState<BatchCrystallizationResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const data = await batchCrystallizationService.simulate(form);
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
            Batch Crystallization &amp; Population Balance Lab
          </h2>
          <p className="text-sm text-[#2C302E]/75">
            Moment-based PBE solver for cooling profiles, supersaturation (&sigma;), nucleation, and crystal size distribution.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60"
        >
          {loading ? 'Simulating...' : 'Run Crystallization'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-medium">Cooling Profile</span>
          <select
            value={form.cooling_profile}
            onChange={(e) => setForm({ ...form, cooling_profile: e.target.value as CoolingProfile })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          >
            <option value="cubic">Cubic Controlled</option>
            <option value="linear">Linear</option>
            <option value="natural">Natural Exponential</option>
          </select>
        </label>

        <label className="block text-sm">
          <span className="font-medium">Initial Temp (&deg;C)</span>
          <input
            type="number"
            value={form.initial_temp_c}
            onChange={(e) => setForm({ ...form, initial_temp_c: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Final Temp (&deg;C)</span>
          <input
            type="number"
            value={form.final_temp_c}
            onChange={(e) => setForm({ ...form, final_temp_c: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Batch Time (min)</span>
          <input
            type="number"
            value={form.batch_time_min}
            onChange={(e) => setForm({ ...form, batch_time_min: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Initial Conc (kg/m&sup3;)</span>
          <input
            type="number"
            value={form.initial_conc_kg_m3}
            onChange={(e) => setForm({ ...form, initial_conc_kg_m3: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Seed Mass (kg/m&sup3;)</span>
          <input
            type="number"
            step="0.5"
            value={form.seed_mass_kg_m3}
            onChange={(e) => setForm({ ...form, seed_mass_kg_m3: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Crystal Yield</div>
            <div className="text-2xl font-bold mt-1">{result.crystal_yield_pct}%</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Mean Size (L&#x2083;&#x2082;)</div>
            <div className="text-2xl font-bold mt-1">{result.mean_crystal_size_um} &mu;m</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Peak Supersaturation</div>
            <div className="text-2xl font-bold mt-1">{result.max_supersaturation_sigma}</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Final Conc</div>
            <div className="text-2xl font-bold mt-1">{result.final_conc_kg_m3} kg/m&sup3;</div>
          </div>
        </div>
      )}
    </div>
  );
};
