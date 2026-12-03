import React, { useState, useEffect } from 'react';
import { simulateNpsh } from '../../../services/npshService';
import type { NpshRequest, NpshResponse } from '../../../types/npsh';

export const NpshWorkstation: React.FC = () => {
  const [req, setReq] = useState<NpshRequest>({
    suction_pressure_kpa: 101.325,
    vapor_pressure_kpa: 7.38,
    static_suction_head_m: 2.5,
    suction_friction_loss_m: 1.2,
    fluid_density_kg_m3: 992,
    npsh_required_m: 3.5,
  });
  const [res, setRes] = useState<NpshResponse | null>(null);

  useEffect(() => {
    simulateNpsh(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-cyan-300">
          Pump NPSHa &amp; Cavitation Margin Rig
        </h3>
        {res && (
          <span
            className={`px-2 py-1 text-xs font-medium rounded ${
              res.is_cavitating
                ? 'bg-rose-900/60 text-rose-300 border border-rose-600'
                : 'bg-emerald-900/60 text-emerald-300 border border-emerald-600'
            }`}
          >
            {res.is_cavitating ? 'Cavitation Risk' : 'Safe Operation'}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Suction Pressure (kPa)</span>
          <input
            type="number"
            step="5"
            value={req.suction_pressure_kpa}
            onChange={(e) => setReq({ ...req, suction_pressure_kpa: Number(e.target.value) || 20 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Vapor Pressure (kPa)</span>
          <input
            type="number"
            step="2"
            value={req.vapor_pressure_kpa}
            onChange={(e) => setReq({ ...req, vapor_pressure_kpa: Number(e.target.value) || 1 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">NPSHr (m)</span>
          <input
            type="number"
            step="0.5"
            value={req.npsh_required_m}
            onChange={(e) => setReq({ ...req, npsh_required_m: Number(e.target.value) || 1 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">NPSHa</div>
            <div className="text-cyan-300 font-semibold">{res.npsh_available_m} m</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Cavitation Margin</div>
            <div className="text-emerald-300 font-semibold">{res.cavitation_margin_m} m</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Safety Ratio</div>
            <div className="text-amber-300 font-semibold">{res.safety_ratio}x</div>
          </div>
        </div>
      )}
    </div>
  );
};
