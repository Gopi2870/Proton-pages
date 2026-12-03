import React, { useState, useEffect } from 'react';
import { simulateFlareStack } from '../../../services/flareStackService';
import type { FlareStackRequest, FlareStackResponse } from '../../../types/flareStack';

export const FlareStackWorkstation: React.FC = () => {
  const [req, setReq] = useState<FlareStackRequest>({
    gas_mass_flow_kg_s: 15,
    gas_lhv_kj_kg: 46000,
    radiant_fraction_f: 0.22,
    transmissivity_tau: 0.9,
    distance_from_flame_m: 60,
  });
  const [res, setRes] = useState<FlareStackResponse | null>(null);

  useEffect(() => {
    simulateFlareStack(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-cyan-300">
          Flare Stack Thermal Radiation &amp; API 521 Rig
        </h3>
        {res && (
          <span
            className={`px-2 py-1 text-xs font-medium rounded ${
              res.safe_for_continuous_work
                ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-600'
                : 'bg-rose-900/60 text-rose-300 border border-rose-600'
            }`}
          >
            {res.safe_for_continuous_work ? 'Safe (<1.58 kW/m2)' : 'Exceeds API 521 Limit'}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Gas Flow (kg/s)</span>
          <input
            type="number"
            step="1"
            value={req.gas_mass_flow_kg_s}
            onChange={(e) => setReq({ ...req, gas_mass_flow_kg_s: Number(e.target.value) || 1 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Distance R (m)</span>
          <input
            type="number"
            step="5"
            value={req.distance_from_flame_m}
            onChange={(e) => setReq({ ...req, distance_from_flame_m: Number(e.target.value) || 10 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Radiant Fraction F</span>
          <input
            type="number"
            step="0.02"
            value={req.radiant_fraction_f}
            onChange={(e) => setReq({ ...req, radiant_fraction_f: Number(e.target.value) || 0.1 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Heat Flux</div>
            <div className="text-amber-300 font-semibold">{res.heat_flux_kw_m2} kW/m2</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Heat Release</div>
            <div className="text-cyan-300 font-semibold">{res.heat_release_mw} MW</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">API 521 Limit</div>
            <div className="text-slate-200 font-semibold">{res.api521_limit_kw_m2} kW/m2</div>
          </div>
        </div>
      )}
    </div>
  );
};
