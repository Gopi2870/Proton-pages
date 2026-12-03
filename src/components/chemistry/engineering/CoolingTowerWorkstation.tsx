import React, { useState, useEffect } from 'react';
import { simulateCoolingTower } from '../../../services/coolingTowerService';
import type { CoolingTowerRequest, CoolingTowerResponse } from '../../../types/coolingTower';

export const CoolingTowerWorkstation: React.FC = () => {
  const [req, setReq] = useState<CoolingTowerRequest>({
    water_inlet_temp_c: 42,
    water_outlet_temp_c: 30,
    air_wet_bulb_temp_c: 24,
    liquid_to_gas_ratio: 1.2,
  });
  const [res, setRes] = useState<CoolingTowerResponse | null>(null);

  useEffect(() => {
    simulateCoolingTower(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <h3 className="text-lg font-semibold text-cyan-300">
        Cooling Tower &amp; Merkel NTU Rig
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Water Inlet (C)</span>
          <input
            type="number"
            value={req.water_inlet_temp_c}
            onChange={(e) => setReq({ ...req, water_inlet_temp_c: Number(e.target.value) || 35 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Water Outlet (C)</span>
          <input
            type="number"
            value={req.water_outlet_temp_c}
            onChange={(e) => setReq({ ...req, water_outlet_temp_c: Number(e.target.value) || 26 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Wet-Bulb (C)</span>
          <input
            type="number"
            value={req.air_wet_bulb_temp_c}
            onChange={(e) => setReq({ ...req, air_wet_bulb_temp_c: Number(e.target.value) || 20 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">L/G Ratio</span>
          <input
            type="number"
            step="0.1"
            value={req.liquid_to_gas_ratio}
            onChange={(e) => setReq({ ...req, liquid_to_gas_ratio: Number(e.target.value) || 0.5 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Merkel NTU (KaV/L)</div>
            <div className="text-cyan-300 font-semibold">{res.merkel_ntu}</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Cooling Range</div>
            <div className="text-emerald-300 font-semibold">{res.cooling_range_c} C</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Approach</div>
            <div className="text-amber-300 font-semibold">{res.approach_c} C</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Effectiveness</div>
            <div className="text-slate-200 font-semibold">{(res.effectiveness * 100).toFixed(1)}%</div>
          </div>
        </div>
      )}
    </div>
  );
};
