import React, { useEffect, useState } from 'react';
import { heatExchangerService } from '../../../services/heatExchangerService';
import type { HeatExchangerResponse } from '../../../types/heatExchanger';

export const HeatExchangerWorkstation: React.FC = () => {
  const [arrangement, setArrangement] = useState<'counterflow' | 'parallelflow'>('counterflow');
  const [tHotIn, setTHotIn] = useState(420);
  const [tColdIn, setTColdIn] = useState(295);
  const [area, setArea] = useState(8.5);
  const [result, setResult] = useState<HeatExchangerResponse | null>(null);

  useEffect(() => {
    void heatExchangerService
      .design({
        flow_arrangement: arrangement,
        t_hot_in_k: tHotIn,
        t_cold_in_k: tColdIn,
        c_hot_w_k: 2500,
        c_cold_w_k: 3200,
        u_w_m2k: 450,
        area_m2: area,
      })
      .then(setResult);
  }, [arrangement, tHotIn, tColdIn, area]);

  return (
    <div className="space-y-4 rounded-xl border border-slate-700/60 bg-slate-900/70 p-5 text-slate-100">
      <div>
        <h2 className="text-lg font-semibold text-orange-300">
          Heat Exchanger LMTD &amp; ε-NTU Design Lab
        </h2>
        <p className="text-xs text-slate-400">
          Counterflow vs. parallel-flow thermal duty, outlet temperatures, NTU &amp; effectiveness
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <label className="text-xs">
          <span className="mb-1 block text-slate-400">Flow Arrangement</span>
          <select
            value={arrangement}
            onChange={(e) => setArrangement(e.target.value as 'counterflow' | 'parallelflow')}
            className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1.5 text-sm"
          >
            <option value="counterflow">Counterflow</option>
            <option value="parallelflow">Parallel Flow</option>
          </select>
        </label>
        <label className="text-xs">
          <span className="mb-1 block text-slate-400">Hot Inlet: {tHotIn} K</span>
          <input
            type="range"
            min={350}
            max={600}
            value={tHotIn}
            onChange={(e) => setTHotIn(Number(e.target.value))}
            className="w-full accent-orange-400"
          />
        </label>
        <label className="text-xs">
          <span className="mb-1 block text-slate-400">Cold Inlet: {tColdIn} K</span>
          <input
            type="range"
            min={270}
            max={330}
            value={tColdIn}
            onChange={(e) => setTColdIn(Number(e.target.value))}
            className="w-full accent-orange-400"
          />
        </label>
        <label className="text-xs">
          <span className="mb-1 block text-slate-400">Surface Area: {area} m²</span>
          <input
            type="range"
            min={1}
            max={25}
            step={0.5}
            value={area}
            onChange={(e) => setArea(Number(e.target.value))}
            className="w-full accent-orange-400"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="rounded-lg bg-slate-800/80 p-3">
            <div className="text-xs text-slate-400">Heat Duty (Q)</div>
            <div className="text-lg font-semibold text-orange-300">{result.q_duty_kw} kW</div>
          </div>
          <div className="rounded-lg bg-slate-800/80 p-3">
            <div className="text-xs text-slate-400">Effectiveness (ε)</div>
            <div className="text-lg font-semibold text-emerald-300">
              {(result.effectiveness * 100).toFixed(1)}%
            </div>
          </div>
          <div className="rounded-lg bg-slate-800/80 p-3">
            <div className="text-xs text-slate-400">LMTD / NTU</div>
            <div className="text-lg font-semibold text-cyan-300">
              {result.lmtd_k} K / {result.ntu}
            </div>
          </div>
          <div className="rounded-lg bg-slate-800/80 p-3">
            <div className="text-xs text-slate-400">Outlets (Hot / Cold)</div>
            <div className="text-lg font-semibold text-amber-300">
              {result.t_hot_out_k} / {result.t_cold_out_k} K
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
