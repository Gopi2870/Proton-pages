import React, { useState } from 'react';
import { cycloneSeparatorService } from '../../../services/cycloneSeparatorService';
import type {
  CycloneSeparatorRequest,
  CycloneSeparatorResponse,
} from '../../../types/cycloneSeparator';

export const CycloneSeparatorWorkstation: React.FC = () => {
  const [form, setForm] = useState<CycloneSeparatorRequest>({
    cyclone_diameter_m: 0.6,
    inlet_velocity_ms: 18,
    particle_density_kgm3: 2400,
    gas_density_kgm3: 1.2,
    gas_viscosity_pas: 1.85e-5,
    effective_turns_ne: 5,
    target_particle_um: 10,
  });

  const [result, setResult] = useState<CycloneSeparatorResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const data = await cycloneSeparatorService.simulate(form);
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
            Cyclone Separator &amp; Lapple Grade Efficiency Lab
          </h2>
          <p className="text-sm text-[#2C302E]/75">
            Stairmand proportions, Lapple cut diameter (d₅₀), grade efficiency curve, and Shepherd-Lapple pressure drop.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60"
        >
          {loading ? 'Simulating...' : 'Run Cyclone Simulation'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-medium">Cyclone Diameter D (m)</span>
          <input
            type="number"
            step="0.05"
            value={form.cyclone_diameter_m}
            onChange={(e) => setForm({ ...form, cyclone_diameter_m: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Inlet Velocity v_i (m/s)</span>
          <input
            type="number"
            step="1"
            value={form.inlet_velocity_ms}
            onChange={(e) => setForm({ ...form, inlet_velocity_ms: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Particle Density (kg/m&sup3;)</span>
          <input
            type="number"
            value={form.particle_density_kgm3}
            onChange={(e) => setForm({ ...form, particle_density_kgm3: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Effective Turns (N_e)</span>
          <input
            type="number"
            step="0.5"
            value={form.effective_turns_ne}
            onChange={(e) => setForm({ ...form, effective_turns_ne: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Target Particle (&mu;m)</span>
          <input
            type="number"
            step="0.5"
            value={form.target_particle_um}
            onChange={(e) => setForm({ ...form, target_particle_um: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Cut Diameter (d₅₀)</div>
            <div className="text-2xl font-bold mt-1">{result.cut_diameter_um} &mu;m</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Target Efficiency</div>
            <div className="text-2xl font-bold mt-1">{result.target_efficiency_pct}%</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Pressure Drop</div>
            <div className="text-2xl font-bold mt-1">{result.pressure_drop_pa} Pa</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Inlet (W &times; H)</div>
            <div className="text-xl font-bold mt-1">{result.inlet_width_m} &times; {result.inlet_height_m} m</div>
          </div>
        </div>
      )}
    </div>
  );
};
