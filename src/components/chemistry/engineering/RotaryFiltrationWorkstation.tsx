import React, { useState } from 'react';
import { rotaryFiltrationService } from '../../../services/rotaryFiltrationService';
import type {
  RotaryFiltrationRequest,
  RotaryFiltrationResponse,
} from '../../../types/rotaryFiltration';

export const RotaryFiltrationWorkstation: React.FC = () => {
  const [form, setForm] = useState<RotaryFiltrationRequest>({
    pressure_drop_pa: 65000,
    slurry_conc_kg_m3: 45,
    filtrate_viscosity_pas: 0.001,
    alpha_0: 1.2e10,
    compressibility_s: 0.35,
    medium_resistance_rm: 2.5e10,
    drum_area_m2: 12,
    submergence_fraction: 0.35,
    drum_speed_rpm: 0.5,
  });

  const [result, setResult] = useState<RotaryFiltrationResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const data = await rotaryFiltrationService.simulate(form);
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
            Rotary Drum Filtration &amp; Cake Compressibility Lab
          </h2>
          <p className="text-sm text-[#2C302E]/75">
            Ruth constant-pressure filtration, compressible cake resistance (&alpha;), and rotary vacuum drum capacity.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60"
        >
          {loading ? 'Simulating...' : 'Run Filtration'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-medium">Pressure Drop &Delta;P (Pa)</span>
          <input
            type="number"
            step="1000"
            value={form.pressure_drop_pa}
            onChange={(e) => setForm({ ...form, pressure_drop_pa: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Slurry Conc (kg/m&sup3;)</span>
          <input
            type="number"
            value={form.slurry_conc_kg_m3}
            onChange={(e) => setForm({ ...form, slurry_conc_kg_m3: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Compressibility Index (s)</span>
          <input
            type="number"
            step="0.05"
            value={form.compressibility_s}
            onChange={(e) => setForm({ ...form, compressibility_s: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Drum Area (m&sup2;)</span>
          <input
            type="number"
            value={form.drum_area_m2}
            onChange={(e) => setForm({ ...form, drum_area_m2: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Drum Speed (rpm)</span>
          <input
            type="number"
            step="0.1"
            value={form.drum_speed_rpm}
            onChange={(e) => setForm({ ...form, drum_speed_rpm: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Submergence Fraction</span>
          <input
            type="number"
            step="0.05"
            value={form.submergence_fraction}
            onChange={(e) => setForm({ ...form, submergence_fraction: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Filtrate Rate</div>
            <div className="text-2xl font-bold mt-1">{result.filtrate_rate_m3_h} m&sup3;/h</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Dry Cake Rate</div>
            <div className="text-2xl font-bold mt-1">{result.dry_cake_rate_kg_h} kg/h</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Cycle Time</div>
            <div className="text-2xl font-bold mt-1">{result.cycle_time_s} s</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Cake Resistance (&alpha;)</div>
            <div className="text-xl font-bold mt-1">{result.specific_cake_resistance_m_kg.toExponential(2)}</div>
          </div>
        </div>
      )}
    </div>
  );
};
