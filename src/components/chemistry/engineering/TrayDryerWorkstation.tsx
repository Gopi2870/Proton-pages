import React, { useState } from 'react';
import { trayDryerService } from '../../../services/trayDryerService';
import type { TrayDryerRequest, TrayDryerResponse } from '../../../types/trayDryer';

export const TrayDryerWorkstation: React.FC = () => {
  const [form, setForm] = useState<TrayDryerRequest>({
    dry_solid_mass_kg: 50,
    drying_area_m2: 4,
    initial_moisture_x0: 0.35,
    critical_moisture_xc: 0.15,
    equilibrium_moisture_xstar: 0.02,
    final_moisture_xf: 0.04,
    constant_rate_nc_kg_m2_h: 1.8,
  });

  const [result, setResult] = useState<TrayDryerResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const data = await trayDryerService.simulate(form);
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
            Tray Dryer &amp; Constant/Falling-Rate Kinetics Lab
          </h2>
          <p className="text-sm text-[#2C302E]/75">
            Moisture-time drying curve, constant-rate vs. falling-rate periods, and total water removed.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60"
        >
          {loading ? 'Simulating...' : 'Run Tray Dryer'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-medium">Dry Solid Mass (kg)</span>
          <input
            type="number"
            value={form.dry_solid_mass_kg}
            onChange={(e) => setForm({ ...form, dry_solid_mass_kg: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Initial Moisture X₀</span>
          <input
            type="number"
            step="0.02"
            value={form.initial_moisture_x0}
            onChange={(e) => setForm({ ...form, initial_moisture_x0: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Final Moisture X_f</span>
          <input
            type="number"
            step="0.01"
            value={form.final_moisture_xf}
            onChange={(e) => setForm({ ...form, final_moisture_xf: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Total Drying Time</div>
            <div className="text-2xl font-bold mt-1">{result.total_drying_time_h} h</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Constant-Rate Time</div>
            <div className="text-2xl font-bold mt-1">{result.constant_rate_time_h} h</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Falling-Rate Time</div>
            <div className="text-2xl font-bold mt-1">{result.falling_rate_time_h} h</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Water Removed</div>
            <div className="text-2xl font-bold mt-1">{result.water_removed_kg} kg</div>
          </div>
        </div>
      )}
    </div>
  );
};
