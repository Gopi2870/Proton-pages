import React, { useState } from 'react';
import { refrigerationCycleService } from '../../../services/refrigerationCycleService';
import type {
  RefrigerationCycleRequest,
  RefrigerationCycleResponse,
} from '../../../types/refrigerationCycle';

export const RefrigerationCycleWorkstation: React.FC = () => {
  const [form, setForm] = useState<RefrigerationCycleRequest>({
    evaporator_temp_c: -10,
    condenser_temp_c: 40,
    cooling_load_kw: 35,
    compressor_efficiency: 0.72,
  });

  const [result, setResult] = useState<RefrigerationCycleResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const data = await refrigerationCycleService.simulate(form);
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
            Vapor-Compression Refrigeration &amp; COP Lab
          </h2>
          <p className="text-sm text-[#2C302E]/75">
            Carnot vs. actual Coefficient of Performance (COP), compressor power, and condenser heat rejection.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-[#D47942] text-white font-semibold hover:bg-[#8B572A] transition-colors disabled:opacity-60"
        >
          {loading ? 'Simulating...' : 'Run Refrigeration Cycle'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-medium">Evaporator Temp (&deg;C)</span>
          <input
            type="number"
            value={form.evaporator_temp_c}
            onChange={(e) => setForm({ ...form, evaporator_temp_c: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Condenser Temp (&deg;C)</span>
          <input
            type="number"
            value={form.condenser_temp_c}
            onChange={(e) => setForm({ ...form, condenser_temp_c: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Cooling Load (kW)</span>
          <input
            type="number"
            value={form.cooling_load_kw}
            onChange={(e) => setForm({ ...form, cooling_load_kw: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-[#8B572A]/30 bg-white px-3 py-2"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Actual COP</div>
            <div className="text-2xl font-bold mt-1">{result.cop_actual}</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Carnot COP</div>
            <div className="text-2xl font-bold mt-1">{result.cop_carnot}</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Compressor Power</div>
            <div className="text-2xl font-bold mt-1">{result.compressor_power_kw} kW</div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#8B572A]/20">
            <div className="text-xs uppercase text-[#8B572A] font-semibold">Capacity</div>
            <div className="text-2xl font-bold mt-1">{result.tons_refrigeration} TR</div>
          </div>
        </div>
      )}
    </div>
  );
};
