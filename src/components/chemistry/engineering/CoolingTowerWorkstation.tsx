import React, { useState } from 'react';
import { coolingTowerService } from '../../../services/coolingTowerService';
import type { CoolingTowerRequest, CoolingTowerResponse } from '../../../types/coolingTower';

export const CoolingTowerWorkstation: React.FC = () => {
  const [form, setForm] = useState<CoolingTowerRequest>({
    water_inlet_temp_c: 42,
    water_outlet_temp_c: 28,
    air_wet_bulb_temp_c: 22,
    water_flow_kg_s: 50,
    liquid_to_gas_ratio: 1.2,
  });

  const [result, setResult] = useState<CoolingTowerResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const data = await coolingTowerService.simulate(form);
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
            Cooling Tower Psychrometrics &amp; Merkel NTU Lab
          </h2>
          <p className="text-sm text-[#2C302E]/75">
            Moist-air enthalpy driving force, Merkel integral (KaV/L), range/approach, and evaporative makeup loss.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60"
        >
          {loading ? 'Simulating...' : 'Run Cooling Tower'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-medium">Water Inlet Temp (&deg;C)</span>
          <input
            type="number"
            value={form.water_inlet_temp_c}
            onChange={(e) => setForm({ ...form, water_inlet_temp_c: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Water Outlet Temp (&deg;C)</span>
          <input
            type="number"
            value={form.water_outlet_temp_c}
            onChange={(e) => setForm({ ...form, water_outlet_temp_c: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Wet-Bulb Temp (&deg;C)</span>
          <input
            type="number"
            value={form.air_wet_bulb_temp_c}
            onChange={(e) => setForm({ ...form, air_wet_bulb_temp_c: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Water Flow L (kg/s)</span>
          <input
            type="number"
            value={form.water_flow_kg_s}
            onChange={(e) => setForm({ ...form, water_flow_kg_s: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">L/G Ratio</span>
          <input
            type="number"
            step="0.1"
            value={form.liquid_to_gas_ratio}
            onChange={(e) => setForm({ ...form, liquid_to_gas_ratio: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Merkel NTU (KaV/L)</div>
            <div className="text-2xl font-bold mt-1">{result.merkel_ntu}</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Range / Approach</div>
            <div className="text-xl font-bold mt-1">{result.cooling_range_c}&deg;C / {result.approach_c}&deg;C</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Evaporation Loss</div>
            <div className="text-2xl font-bold mt-1">{result.evaporation_loss_kg_s} kg/s</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Outlet Air Enthalpy</div>
            <div className="text-2xl font-bold mt-1">{result.air_outlet_enthalpy_kj_kg} kJ/kg</div>
          </div>
        </div>
      )}
    </div>
  );
};
