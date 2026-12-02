import React, { useState } from 'react';
import { centrifugeSeparationService } from '../../../services/centrifugeSeparationService';
import type { CentrifugeRequest, CentrifugeResponse } from '../../../types/centrifugeSeparation';

export const CentrifugeSeparationWorkstation: React.FC = () => {
  const [form, setForm] = useState<CentrifugeRequest>({
    bowl_radius_m: 0.075,
    liquid_inner_radius_m: 0.035,
    bowl_length_m: 0.75,
    speed_rpm: 12000,
    particle_density_kgm3: 1450,
    fluid_density_kgm3: 1000,
    fluid_viscosity_pas: 0.0012,
    feed_flow_l_min: 15,
  });

  const [result, setResult] = useState<CentrifugeResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const data = await centrifugeSeparationService.simulate(form);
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
            Centrifugal Separation &amp; Sigma Factor Scale-Up Lab
          </h2>
          <p className="text-sm text-[#2C302E]/75">
            Tubular-bowl Ambler Sigma factor (&Sigma;), relative centrifugal force (RCF), and cut particle diameter (d₅₀).
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60"
        >
          {loading ? 'Simulating...' : 'Run Centrifuge'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-medium">Speed (RPM)</span>
          <input
            type="number"
            step="500"
            value={form.speed_rpm}
            onChange={(e) => setForm({ ...form, speed_rpm: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Feed Flow (L/min)</span>
          <input
            type="number"
            step="1"
            value={form.feed_flow_l_min}
            onChange={(e) => setForm({ ...form, feed_flow_l_min: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Bowl Radius r₂ (m)</span>
          <input
            type="number"
            step="0.005"
            value={form.bowl_radius_m}
            onChange={(e) => setForm({ ...form, bowl_radius_m: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Sigma Factor (&Sigma;)</div>
            <div className="text-2xl font-bold mt-1">{result.sigma_factor_m2} m&sup2;</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">RCF (&times; g)</div>
            <div className="text-2xl font-bold mt-1">{result.relative_centrifugal_force_g}</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Cut Size (d₅₀)</div>
            <div className="text-2xl font-bold mt-1">{result.cut_diameter_um} &mu;m</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Throughput</div>
            <div className="text-2xl font-bold mt-1">{result.throughput_m3_h} m&sup3;/h</div>
          </div>
        </div>
      )}
    </div>
  );
};
