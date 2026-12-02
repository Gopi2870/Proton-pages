import React, { useState } from 'react';
import { packedBedReactorService } from '../../../services/packedBedReactorService';
import type { PackedBedRequest, PackedBedResponse, PelletGeometry } from '../../../types/packedBedReactor';

export const PackedBedReactorWorkstation: React.FC = () => {
  const [form, setForm] = useState<PackedBedRequest>({
    geometry: 'sphere',
    rate_constant_k: 0.15,
    effective_diffusivity_de: 2.5e-6,
    pellet_radius_m: 0.003,
    bed_void_fraction: 0.42,
    superficial_velocity_ms: 0.8,
    fluid_density_kgm3: 1.18,
    fluid_viscosity_pas: 1.85e-5,
    bed_length_m: 2.5,
    inlet_pressure_pa: 202650,
    observed_rate_mol_m3_s: 1.2,
    bulk_concentration_mol_m3: 40,
  });

  const [result, setResult] = useState<PackedBedResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const data = await packedBedReactorService.simulate(form);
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
            Packed-Bed Catalytic Reactor (PBR) &amp; Thiele Modulus Lab
          </h2>
          <p className="text-sm text-[#2C302E]/75">
            Ergun pressure drop, internal effectiveness factor (&eta;), and Weisz-Prater mass-transfer diagnostics.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60"
        >
          {loading ? 'Simulating...' : 'Run PBR Simulation'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-medium">Pellet Geometry</span>
          <select
            value={form.geometry}
            onChange={(e) => setForm({ ...form, geometry: e.target.value as PelletGeometry })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          >
            <option value="sphere">Sphere</option>
            <option value="slab">Infinite Slab</option>
            <option value="cylinder">Infinite Cylinder</option>
          </select>
        </label>

        <label className="block text-sm">
          <span className="font-medium">Rate Constant k (s⁻¹)</span>
          <input
            type="number"
            step="0.01"
            value={form.rate_constant_k}
            onChange={(e) => setForm({ ...form, rate_constant_k: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Pellet Radius R (m)</span>
          <input
            type="number"
            step="0.0005"
            value={form.pellet_radius_m}
            onChange={(e) => setForm({ ...form, pellet_radius_m: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Void Fraction &epsilon;</span>
          <input
            type="number"
            step="0.02"
            value={form.bed_void_fraction}
            onChange={(e) => setForm({ ...form, bed_void_fraction: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Superficial Velocity u₀ (m/s)</span>
          <input
            type="number"
            step="0.1"
            value={form.superficial_velocity_ms}
            onChange={(e) => setForm({ ...form, superficial_velocity_ms: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Bed Length L (m)</span>
          <input
            type="number"
            step="0.25"
            value={form.bed_length_m}
            onChange={(e) => setForm({ ...form, bed_length_m: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>
      </div>

      {result && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
              <div className="text-xs uppercase text-[#8B572A] font-semibold">Thiele Modulus (&phi;)</div>
              <div className="text-2xl font-bold mt-1">{result.thiele_modulus}</div>
            </div>
            <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
              <div className="text-xs uppercase text-[#8B572A] font-semibold">Effectiveness (&eta;)</div>
              <div className="text-2xl font-bold mt-1">{(result.effectiveness_factor * 100).toFixed(2)}%</div>
            </div>
            <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
              <div className="text-xs uppercase text-[#8B572A] font-semibold">Ergun &Delta;P/L (Pa/m)</div>
              <div className="text-2xl font-bold mt-1">{result.ergun_dp_dl_pa_m}</div>
            </div>
            <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
              <div className="text-xs uppercase text-[#8B572A] font-semibold">Outlet Conversion (X)</div>
              <div className="text-2xl font-bold mt-1">{(result.outlet_conversion * 100).toFixed(2)}%</div>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20 text-sm">
            <span className="font-semibold text-[#8B572A]">Weisz-Prater Criterion (C_WP = {result.weisz_prater_cwp}): </span>
            <span>{result.regime}</span>
          </div>
        </div>
      )}
    </div>
  );
};
