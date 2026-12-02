import React, { useState, useEffect } from 'react';
import { simulateCyclone } from '../../../services/cycloneService';
import type { CycloneRequest, CycloneResponse } from '../../../types/cyclone';

export const CycloneWorkstation: React.FC = () => {
  const [req, setReq] = useState<CycloneRequest>({
    inlet_velocity_m_s: 18,
    inlet_width_m: 0.15,
    effective_turns: 5,
    particle_density_kg_m3: 2500,
    gas_density_kg_m3: 1.2,
    gas_viscosity_pa_s: 1.8e-5,
    particle_diameter_um: 8,
  });
  const [res, setRes] = useState<CycloneResponse | null>(null);

  useEffect(() => {
    simulateCyclone(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <h3 className="text-lg font-semibold text-cyan-300">
        Cyclone Separator &amp; Lapple Cut-Size Rig
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Inlet Velocity (m/s)</span>
          <input
            type="number"
            value={req.inlet_velocity_m_s}
            onChange={(e) => setReq({ ...req, inlet_velocity_m_s: Number(e.target.value) || 5 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Particle Diameter (um)</span>
          <input
            type="number"
            value={req.particle_diameter_um}
            onChange={(e) => setReq({ ...req, particle_diameter_um: Number(e.target.value) || 1 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Effective Turns (N_e)</span>
          <input
            type="number"
            step="0.5"
            value={req.effective_turns}
            onChange={(e) => setReq({ ...req, effective_turns: Number(e.target.value) || 1 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Cut Size (d50)</div>
            <div className="text-cyan-300 font-semibold">{res.cut_size_d50_um} um</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Collection Efficiency</div>
            <div className="text-emerald-300 font-semibold">{(res.collection_efficiency * 100).toFixed(1)}%</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Pressure Drop</div>
            <div className="text-amber-300 font-semibold">{res.pressure_drop_pa} Pa</div>
          </div>
        </div>
      )}
    </div>
  );
};
