import React, { useState, useEffect } from 'react';
import { simulateBaghouse } from '../../../services/baghouseService';
import type { BaghouseRequest, BaghouseResponse } from '../../../types/baghouse';

export const BaghouseWorkstation: React.FC = () => {
  const [req, setReq] = useState<BaghouseRequest>({
    gas_flow_m3_min: 450,
    filter_cloth_area_m2: 300,
    dust_loading_g_m3: 12,
    cycle_time_min: 20,
    specific_cake_resistance_k2: 45000,
  });
  const [res, setRes] = useState<BaghouseResponse | null>(null);

  useEffect(() => {
    simulateBaghouse(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <h3 className="text-lg font-semibold text-cyan-300">
        Baghouse Fabric Filter &amp; Air-to-Cloth Ratio Rig
      </h3>

      <div className="grid grid-cols-3 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Gas Flow (m3/min)</span>
          <input
            type="number"
            step="25"
            value={req.gas_flow_m3_min}
            onChange={(e) => setReq({ ...req, gas_flow_m3_min: Number(e.target.value) || 50 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Cloth Area (m2)</span>
          <input
            type="number"
            step="25"
            value={req.filter_cloth_area_m2}
            onChange={(e) => setReq({ ...req, filter_cloth_area_m2: Number(e.target.value) || 50 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Cycle Time (min)</span>
          <input
            type="number"
            step="5"
            value={req.cycle_time_min}
            onChange={(e) => setReq({ ...req, cycle_time_min: Number(e.target.value) || 2 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Air-to-Cloth</div>
            <div className="text-cyan-300 font-semibold">{res.air_to_cloth_ratio_m_min} m/min</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Total dP</div>
            <div className="text-amber-300 font-semibold">{res.total_pressure_drop_pa} Pa</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Cake Loading</div>
            <div className="text-emerald-300 font-semibold">{res.cake_areal_density_g_m2} g/m2</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Cake dP</div>
            <div className="text-slate-200 font-semibold">{res.cake_pressure_drop_pa} Pa</div>
          </div>
        </div>
      )}
    </div>
  );
};
