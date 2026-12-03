import React, { useState, useEffect } from 'react';
import { simulateOrificeMeter } from '../../../services/orificeMeterService';
import type { OrificeMeterRequest, OrificeMeterResponse } from '../../../types/orificeMeter';

export const OrificeMeterWorkstation: React.FC = () => {
  const [req, setReq] = useState<OrificeMeterRequest>({
    pipe_diameter_mm: 100,
    orifice_diameter_mm: 50,
    differential_pressure_kpa: 25,
    fluid_density_kg_m3: 1000,
    discharge_coeff: 0.61,
  });
  const [res, setRes] = useState<OrificeMeterResponse | null>(null);

  useEffect(() => {
    simulateOrificeMeter(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <h3 className="text-lg font-semibold text-cyan-300">
        Orifice &amp; Venturi Differential-Pressure Flow Meter Rig
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Pipe Dia D (mm)</span>
          <input
            type="number"
            value={req.pipe_diameter_mm}
            onChange={(e) => setReq({ ...req, pipe_diameter_mm: Number(e.target.value) || 20 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Orifice Dia d (mm)</span>
          <input
            type="number"
            value={req.orifice_diameter_mm}
            onChange={(e) => setReq({ ...req, orifice_diameter_mm: Number(e.target.value) || 5 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Diff Pressure dP (kPa)</span>
          <input
            type="number"
            step="5"
            value={req.differential_pressure_kpa}
            onChange={(e) => setReq({ ...req, differential_pressure_kpa: Number(e.target.value) || 1 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Volumetric Flow</div>
            <div className="text-cyan-300 font-semibold">{res.volumetric_flow_m3_h} m3/h</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Mass Flow</div>
            <div className="text-emerald-300 font-semibold">{res.mass_flow_kg_s} kg/s</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Beta Ratio (d/D)</div>
            <div className="text-slate-200 font-semibold">{res.beta_ratio}</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Perm Head Loss</div>
            <div className="text-amber-300 font-semibold">{res.permanent_head_loss_kpa} kPa</div>
          </div>
        </div>
      )}
    </div>
  );
};
