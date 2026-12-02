import React, { useState } from 'react';
import { sedimentationService } from '../../../services/sedimentationService';
import type { SedimentationRequest, SedimentationResponse } from '../../../types/sedimentation';

export const SedimentationWorkstation: React.FC = () => {
  const [form, setForm] = useState<SedimentationRequest>({
    feed_flow_m3_h: 120,
    feed_conc_kg_m3: 40,
    underflow_conc_kg_m3: 280,
    stokes_velocity_m_h: 3.5,
    richardson_zaki_n: 4.65,
    solid_density_kg_m3: 2600,
  });

  const [result, setResult] = useState<SedimentationResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const data = await sedimentationService.simulate(form);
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
            Gravity Sedimentation &amp; Thickener Design Lab
          </h2>
          <p className="text-sm text-[#2C302E]/75">
            Coe-Clevenger limiting solid flux, hindered settling velocity, and thickener diameter sizing.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60"
        >
          {loading ? 'Simulating...' : 'Run Thickener Sizing'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-medium">Feed Flow Q₀ (m&sup3;/h)</span>
          <input
            type="number"
            value={form.feed_flow_m3_h}
            onChange={(e) => setForm({ ...form, feed_flow_m3_h: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Feed Conc C₀ (kg/m&sup3;)</span>
          <input
            type="number"
            value={form.feed_conc_kg_m3}
            onChange={(e) => setForm({ ...form, feed_conc_kg_m3: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Underflow Conc C_u (kg/m&sup3;)</span>
          <input
            type="number"
            value={form.underflow_conc_kg_m3}
            onChange={(e) => setForm({ ...form, underflow_conc_kg_m3: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Thickener Area</div>
            <div className="text-2xl font-bold mt-1">{result.required_thickener_area_m2} m&sup2;</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Diameter</div>
            <div className="text-2xl font-bold mt-1">{result.thickener_diameter_m} m</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Limiting Flux</div>
            <div className="text-2xl font-bold mt-1">{result.limiting_flux_kg_m2_h} kg/m&sup2;&middot;h</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Overflow Rate</div>
            <div className="text-2xl font-bold mt-1">{result.overflow_rate_m3_h} m&sup3;/h</div>
          </div>
        </div>
      )}
    </div>
  );
};
