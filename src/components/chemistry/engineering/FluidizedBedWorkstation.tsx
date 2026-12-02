import React, { useState } from 'react';
import { fluidizedBedService } from '../../../services/fluidizedBedService';
import type { FluidizedBedRequest, FluidizedBedResponse } from '../../../types/fluidizedBed';

export const FluidizedBedWorkstation: React.FC = () => {
  const [form, setForm] = useState<FluidizedBedRequest>({
    particle_diameter_m: 0.0004,
    particle_density_kgm3: 2500,
    gas_density_kgm3: 1.2,
    gas_viscosity_pas: 1.8e-5,
    void_fraction_mf: 0.45,
    static_bed_height_m: 0.8,
    superficial_velocity_ms: 0.35,
  });

  const [result, setResult] = useState<FluidizedBedResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const data = await fluidizedBedService.simulate(form);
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
            Fluidized Bed Hydrodynamics &amp; U_mf Lab
          </h2>
          <p className="text-sm text-[#2C302E]/75">
            Wen-Yu minimum fluidization velocity, terminal settling velocity, and Richardson-Zaki bed expansion.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60"
        >
          {loading ? 'Simulating...' : 'Run Fluidization'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-medium">Particle Diameter d_p (m)</span>
          <input
            type="number"
            step="0.0001"
            value={form.particle_diameter_m}
            onChange={(e) => setForm({ ...form, particle_diameter_m: Number(e.target.value) })}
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
          <span className="font-medium">Superficial Velocity u₀ (m/s)</span>
          <input
            type="number"
            step="0.05"
            value={form.superficial_velocity_ms}
            onChange={(e) => setForm({ ...form, superficial_velocity_ms: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Static Bed Height (m)</span>
          <input
            type="number"
            step="0.1"
            value={form.static_bed_height_m}
            onChange={(e) => setForm({ ...form, static_bed_height_m: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Voidage at mf (&epsilon;_mf)</span>
          <input
            type="number"
            step="0.02"
            value={form.void_fraction_mf}
            onChange={(e) => setForm({ ...form, void_fraction_mf: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Gas Density (kg/m&sup3;)</span>
          <input
            type="number"
            step="0.1"
            value={form.gas_density_kgm3}
            onChange={(e) => setForm({ ...form, gas_density_kgm3: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>
      </div>

      {result && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
              <div className="text-xs uppercase text-[#8B572A] font-semibold">U_mf (m/s)</div>
              <div className="text-2xl font-bold mt-1">{result.u_mf_ms}</div>
            </div>
            <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
              <div className="text-xs uppercase text-[#8B572A] font-semibold">U_terminal (m/s)</div>
              <div className="text-2xl font-bold mt-1">{result.u_terminal_ms}</div>
            </div>
            <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
              <div className="text-xs uppercase text-[#8B572A] font-semibold">Expanded Height</div>
              <div className="text-2xl font-bold mt-1">{result.expanded_bed_height_m} m</div>
            </div>
            <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
              <div className="text-xs uppercase text-[#8B572A] font-semibold">Fluidized &Delta;P</div>
              <div className="text-2xl font-bold mt-1">{result.fluidized_pressure_drop_pa} Pa</div>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20 text-sm">
            <span className="font-semibold text-[#8B572A]">Operating Regime (Ar = {result.archimedes_number}): </span>
            <span>{result.operating_regime}</span>
          </div>
        </div>
      )}
    </div>
  );
};
