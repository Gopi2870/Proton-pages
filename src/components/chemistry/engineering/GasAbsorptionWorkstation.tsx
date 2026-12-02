import React, { useState } from 'react';
import { gasAbsorptionService } from '../../../services/gasAbsorptionService';
import type { GasAbsorptionRequest, GasAbsorptionResponse } from '../../../types/gasAbsorption';

export const GasAbsorptionWorkstation: React.FC = () => {
  const [form, setForm] = useState<GasAbsorptionRequest>({
    gas_flow_mol_s: 25,
    liquid_flow_mol_s: 40,
    henry_slope_m: 1.1,
    inlet_gas_mole_frac: 0.05,
    target_removal_pct: 95,
    htu_og_m: 0.65,
  });

  const [result, setResult] = useState<GasAbsorptionResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const data = await gasAbsorptionService.simulate(form);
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
            Gas Absorption &amp; Stripping Packed Column Lab
          </h2>
          <p className="text-sm text-[#2C302E]/75">
            Colburn analytical N_OG, absorption factor (A = L/mG), H_OG, and total packing height (Z).
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60"
        >
          {loading ? 'Simulating...' : 'Run Absorption'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-medium">Gas Flow G (mol/s)</span>
          <input
            type="number"
            value={form.gas_flow_mol_s}
            onChange={(e) => setForm({ ...form, gas_flow_mol_s: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Liquid Flow L (mol/s)</span>
          <input
            type="number"
            value={form.liquid_flow_mol_s}
            onChange={(e) => setForm({ ...form, liquid_flow_mol_s: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Henry Slope (m)</span>
          <input
            type="number"
            step="0.1"
            value={form.henry_slope_m}
            onChange={(e) => setForm({ ...form, henry_slope_m: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Target Removal (%)</span>
          <input
            type="number"
            step="0.5"
            value={form.target_removal_pct}
            onChange={(e) => setForm({ ...form, target_removal_pct: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">H_OG (m)</span>
          <input
            type="number"
            step="0.05"
            value={form.htu_og_m}
            onChange={(e) => setForm({ ...form, htu_og_m: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Absorption Factor (A)</div>
            <div className="text-2xl font-bold mt-1">{result.absorption_factor_a}</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Transfer Units (N_OG)</div>
            <div className="text-2xl font-bold mt-1">{result.ntu_og}</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Packing Height (Z)</div>
            <div className="text-2xl font-bold mt-1">{result.packing_height_m} m</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Outlet Gas y_out</div>
            <div className="text-2xl font-bold mt-1">{result.outlet_gas_mole_frac}</div>
          </div>
        </div>
      )}
    </div>
  );
};
