import React, { useState, useEffect } from 'react';
import { simulateBoiler } from '../../../services/boilerService';
import type { BoilerRequest, BoilerResponse } from '../../../types/boiler';

export const BoilerWorkstation: React.FC = () => {
  const [req, setReq] = useState<BoilerRequest>({
    steam_flow_tph: 25,
    steam_enthalpy_kj_kg: 2790,
    feedwater_enthalpy_kj_kg: 419,
    fuel_flow_kg_h: 1950,
    fuel_hhv_kj_kg: 42000,
  });
  const [res, setRes] = useState<BoilerResponse | null>(null);

  useEffect(() => {
    simulateBoiler(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <h3 className="text-lg font-semibold text-cyan-300">
        Steam Boiler Efficiency &amp; ASME Heat-Loss Rig
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Steam Flow (tph)</span>
          <input
            type="number"
            step="1"
            value={req.steam_flow_tph}
            onChange={(e) => setReq({ ...req, steam_flow_tph: Number(e.target.value) || 5 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Fuel Flow (kg/h)</span>
          <input
            type="number"
            step="50"
            value={req.fuel_flow_kg_h}
            onChange={(e) => setReq({ ...req, fuel_flow_kg_h: Number(e.target.value) || 200 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Fuel HHV (kJ/kg)</span>
          <input
            type="number"
            step="1000"
            value={req.fuel_hhv_kj_kg}
            onChange={(e) => setReq({ ...req, fuel_hhv_kj_kg: Number(e.target.value) || 10000 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Thermal Efficiency</div>
            <div className="text-emerald-300 font-semibold">{res.thermal_efficiency_pct}%</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Heat Output</div>
            <div className="text-cyan-300 font-semibold">{res.heat_output_mw} MW</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Evaporation Ratio</div>
            <div className="text-slate-200 font-semibold">{res.evaporation_ratio}</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Total Heat Loss</div>
            <div className="text-amber-300 font-semibold">{res.total_heat_loss_pct}%</div>
          </div>
        </div>
      )}
    </div>
  );
};
