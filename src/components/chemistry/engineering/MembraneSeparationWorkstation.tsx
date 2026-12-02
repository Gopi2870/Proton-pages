import React, { useState } from 'react';
import { membraneSeparationService } from '../../../services/membraneSeparationService';
import type {
  MembraneMode,
  MembraneSeparationRequest,
  MembraneSeparationResponse,
} from '../../../types/membraneSeparation';

export const MembraneSeparationWorkstation: React.FC = () => {
  const [form, setForm] = useState<MembraneSeparationRequest>({
    mode: 'gas_permeation',
    feed_pressure_bar: 15,
    permeate_pressure_bar: 1,
    feed_mole_fraction_a: 0.21,
    permeance_a_gpu: 120,
    permeance_b_gpu: 20,
    stage_cut_theta: 0.35,
    feed_flow_mol_s: 5,
    ro_feed_conc_kg_m3: 35,
    ro_temp_c: 25,
    ro_applied_pressure_bar: 55,
    ro_water_permeability_lmh_bar: 1.8,
    ro_salt_permeability_lmh: 0.45,
  });

  const [result, setResult] = useState<MembraneSeparationResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const data = await membraneSeparationService.simulate(form);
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
            Membrane Separation &amp; Gas Permeation / RO Lab
          </h2>
          <p className="text-sm text-[#2C302E]/75">
            Solution-diffusion gas permeation selectivity, stage-cut mass balance, and reverse osmosis desalination.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60"
        >
          {loading ? 'Simulating...' : 'Run Membrane Simulation'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-medium">Separation Mode</span>
          <select
            value={form.mode}
            onChange={(e) => setForm({ ...form, mode: e.target.value as MembraneMode })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          >
            <option value="gas_permeation">Gas Permeation</option>
            <option value="reverse_osmosis">Reverse Osmosis (RO)</option>
          </select>
        </label>

        <label className="block text-sm">
          <span className="font-medium">Feed Pressure (bar)</span>
          <input
            type="number"
            value={form.feed_pressure_bar}
            onChange={(e) => setForm({ ...form, feed_pressure_bar: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Stage Cut (&theta;)</span>
          <input
            type="number"
            step="0.05"
            value={form.stage_cut_theta}
            onChange={(e) => setForm({ ...form, stage_cut_theta: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Permeance A (GPU)</span>
          <input
            type="number"
            value={form.permeance_a_gpu}
            onChange={(e) => setForm({ ...form, permeance_a_gpu: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">RO Applied Pressure (bar)</span>
          <input
            type="number"
            value={form.ro_applied_pressure_bar}
            onChange={(e) => setForm({ ...form, ro_applied_pressure_bar: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">RO Feed Salinity (kg/m&sup3;)</span>
          <input
            type="number"
            value={form.ro_feed_conc_kg_m3}
            onChange={(e) => setForm({ ...form, ro_feed_conc_kg_m3: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Selectivity (&alpha;)</div>
            <div className="text-2xl font-bold mt-1">{result.selectivity_alpha}</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Permeate Purity</div>
            <div className="text-2xl font-bold mt-1">{(result.permeate_purity_a * 100).toFixed(2)}%</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">RO Water Flux</div>
            <div className="text-2xl font-bold mt-1">{result.water_flux_lmh} LMH</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Salt Rejection</div>
            <div className="text-2xl font-bold mt-1">{result.salt_rejection_pct}%</div>
          </div>
        </div>
      )}
    </div>
  );
};
