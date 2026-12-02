import React, { useState } from 'react';
import { flowMeterService } from '../../../services/flowMeterService';
import type { FlowMeterRequest, FlowMeterResponse, FlowMeterType } from '../../../types/flowMeter';

export const FlowMeterWorkstation: React.FC = () => {
  const [form, setForm] = useState<FlowMeterRequest>({
    meter_type: 'orifice',
    pipe_diameter_m: 0.15,
    throat_diameter_m: 0.075,
    pressure_drop_pa: 25000,
    fluid_density_kgm3: 998,
  });

  const [result, setResult] = useState<FlowMeterResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const data = await flowMeterService.simulate(form);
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
            Orifice &amp; Venturi Differential Pressure Flowmeter Lab
          </h2>
          <p className="text-sm text-[#2C302E]/75">
            Discharge coefficient (C_d), beta ratio (&beta;), volumetric flow rate, and permanent pressure loss.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60"
        >
          {loading ? 'Simulating...' : 'Run Flowmeter'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-medium">Meter Type</span>
          <select
            value={form.meter_type}
            onChange={(e) => setForm({ ...form, meter_type: e.target.value as FlowMeterType })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          >
            <option value="orifice">Orifice Plate</option>
            <option value="venturi">Venturi Tube</option>
          </select>
        </label>

        <label className="block text-sm">
          <span className="font-medium">Throat Diameter d (m)</span>
          <input
            type="number"
            step="0.005"
            value={form.throat_diameter_m}
            onChange={(e) => setForm({ ...form, throat_diameter_m: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Differential &Delta;P (Pa)</span>
          <input
            type="number"
            step="500"
            value={form.pressure_drop_pa}
            onChange={(e) => setForm({ ...form, pressure_drop_pa: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Flow Rate</div>
            <div className="text-2xl font-bold mt-1">{result.volumetric_flow_l_s} L/s</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Beta Ratio (&beta;)</div>
            <div className="text-2xl font-bold mt-1">{result.beta_ratio}</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">C_d</div>
            <div className="text-2xl font-bold mt-1">{result.discharge_coeff_cd}</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Permanent Loss</div>
            <div className="text-2xl font-bold mt-1">{result.permanent_loss_pct}%</div>
          </div>
        </div>
      )}
    </div>
  );
};
