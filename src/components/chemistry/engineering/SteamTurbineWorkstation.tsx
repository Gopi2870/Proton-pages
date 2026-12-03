import React, { useState, useEffect } from 'react';
import { simulateSteamTurbine } from '../../../services/steamTurbineService';
import type { SteamTurbineRequest, SteamTurbineResponse } from '../../../types/steamTurbine';

export const SteamTurbineWorkstation: React.FC = () => {
  const [req, setReq] = useState<SteamTurbineRequest>({
    inlet_enthalpy_kj_kg: 3375,
    isentropic_exit_enthalpy_kj_kg: 2150,
    condensate_enthalpy_kj_kg: 191.8,
    steam_mass_flow_kg_s: 12,
    isentropic_efficiency: 0.84,
  });
  const [res, setRes] = useState<SteamTurbineResponse | null>(null);

  useEffect(() => {
    simulateSteamTurbine(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <h3 className="text-lg font-semibold text-cyan-300">
        Steam Turbine &amp; Rankine Cycle Expansion Rig
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Inlet Enthalpy h1 (kJ/kg)</span>
          <input
            type="number"
            step="25"
            value={req.inlet_enthalpy_kj_kg}
            onChange={(e) => setReq({ ...req, inlet_enthalpy_kj_kg: Number(e.target.value) || 2500 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Steam Flow (kg/s)</span>
          <input
            type="number"
            step="1"
            value={req.steam_mass_flow_kg_s}
            onChange={(e) => setReq({ ...req, steam_mass_flow_kg_s: Number(e.target.value) || 1 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Isentropic Eff</span>
          <input
            type="number"
            step="0.02"
            min="0.3"
            max="1"
            value={req.isentropic_efficiency}
            onChange={(e) => setReq({ ...req, isentropic_efficiency: Math.min(1, Math.max(0.3, Number(e.target.value) || 0.8)) })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Shaft Power</div>
            <div className="text-cyan-300 font-semibold">{res.shaft_power_mw} MW</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Thermal Eff</div>
            <div className="text-emerald-300 font-semibold">{(res.rankine_thermal_efficiency * 100).toFixed(1)}%</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Actual Exit h2</div>
            <div className="text-amber-300 font-semibold">{res.actual_exit_enthalpy_kj_kg} kJ/kg</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Heat Added</div>
            <div className="text-slate-200 font-semibold">{res.heat_added_mw} MW</div>
          </div>
        </div>
      )}
    </div>
  );
};
