import React, { useState } from 'react';
import { thermalRunawayService } from '../../../services/thermalRunawayService';
import type { ThermalRunawayRequest, ThermalRunawayResponse } from '../../../types/thermalRunaway';

export const ThermalRunawayWorkstation: React.FC = () => {
  const [form, setForm] = useState<ThermalRunawayRequest>({
    coolant_temp_c: 80,
    activation_energy_kj_mol: 85,
    heat_of_reaction_kj_mol: 120,
    pre_exp_factor_s_inv: 1e9,
    reactant_conc_mol_m3: 2000,
    reactor_volume_m3: 2,
    ua_w_k: 1800,
    fluid_cp_j_m3_k: 3.5e6,
  });

  const [result, setResult] = useState<ThermalRunawayResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const data = await thermalRunawayService.simulate(form);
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
            Thermal Runaway &amp; Semenov Criterion Lab
          </h2>
          <p className="text-sm text-[#2C302E]/75">
            Semenov number (&Psi; vs. e⁻¹), heat generation vs. jacket cooling curves, and adiabatic temperature rise.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60"
        >
          {loading ? 'Simulating...' : 'Run Safety Check'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-medium">Coolant Temp T_c (&deg;C)</span>
          <input
            type="number"
            value={form.coolant_temp_c}
            onChange={(e) => setForm({ ...form, coolant_temp_c: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Activation Energy E_a (kJ/mol)</span>
          <input
            type="number"
            value={form.activation_energy_kj_mol}
            onChange={(e) => setForm({ ...form, activation_energy_kj_mol: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Cooling UA (W/K)</span>
          <input
            type="number"
            value={form.ua_w_k}
            onChange={(e) => setForm({ ...form, ua_w_k: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Semenov (&Psi;)</div>
            <div className="text-2xl font-bold mt-1">{result.semenov_number_psi}</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Critical (&Psi;_c)</div>
            <div className="text-2xl font-bold mt-1">{result.critical_semenov}</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Runaway Risk</div>
            <div className="text-2xl font-bold mt-1">{result.runaway_risk ? 'UNSAFE' : 'SAFE'}</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">&Delta;T_ad</div>
            <div className="text-2xl font-bold mt-1">{result.adiabatic_temp_rise_c} &deg;C</div>
          </div>
        </div>
      )}
    </div>
  );
};
