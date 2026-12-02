import React, { useState } from 'react';
import { combustionFlameService } from '../../../services/combustionFlameService';
import type {
  CombustionFlameRequest,
  CombustionFlameResponse,
  FuelType,
} from '../../../types/combustionFlame';

export const CombustionFlameWorkstation: React.FC = () => {
  const [form, setForm] = useState<CombustionFlameRequest>({
    fuel: 'methane',
    equivalence_ratio_phi: 0.9,
    inlet_temp_c: 25,
    heat_loss_pct: 5,
  });

  const [result, setResult] = useState<CombustionFlameResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const data = await combustionFlameService.simulate(form);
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
            Adiabatic Flame Temperature &amp; Combustion Stoichiometry Lab
          </h2>
          <p className="text-sm text-[#2C302E]/75">
            Equivalence ratio (&phi;), stoichiometric/actual air-fuel ratio, excess air, and flue gas composition.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60"
        >
          {loading ? 'Simulating...' : 'Run Combustion'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-medium">Fuel</span>
          <select
            value={form.fuel}
            onChange={(e) => setForm({ ...form, fuel: e.target.value as FuelType })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          >
            <option value="methane">Methane (CH₄)</option>
            <option value="ethane">Ethane (C₂H₆)</option>
            <option value="propane">Propane (C₃H₈)</option>
            <option value="hydrogen">Hydrogen (H₂)</option>
          </select>
        </label>

        <label className="block text-sm">
          <span className="font-medium">Equivalence Ratio (&phi;)</span>
          <input
            type="number"
            step="0.05"
            value={form.equivalence_ratio_phi}
            onChange={(e) => setForm({ ...form, equivalence_ratio_phi: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Heat Loss (%)</span>
          <input
            type="number"
            step="1"
            value={form.heat_loss_pct}
            onChange={(e) => setForm({ ...form, heat_loss_pct: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Flame Temp (T_ad)</div>
            <div className="text-2xl font-bold mt-1">{result.adiabatic_flame_temp_c} &deg;C</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Actual AFR</div>
            <div className="text-2xl font-bold mt-1">{result.actual_afr_mass}</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Excess Air</div>
            <div className="text-2xl font-bold mt-1">{result.excess_air_pct}%</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Flue CO₂ / O₂</div>
            <div className="text-xl font-bold mt-1">{result.flue_co2_pct}% / {result.flue_o2_pct}%</div>
          </div>
        </div>
      )}
    </div>
  );
};
