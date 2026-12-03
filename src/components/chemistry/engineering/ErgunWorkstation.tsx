import React, { useState, useEffect } from 'react';
import { simulateErgun } from '../../../services/ergunService';
import type { ErgunRequest, ErgunResponse } from '../../../types/ergun';

export const ErgunWorkstation: React.FC = () => {
  const [req, setReq] = useState<ErgunRequest>({
    bed_length_m: 2.5,
    particle_diameter_mm: 4.0,
    void_fraction: 0.4,
    superficial_velocity_m_s: 0.35,
    fluid_density_kg_m3: 1.2,
    fluid_viscosity_pa_s: 1.8e-5,
  });
  const [res, setRes] = useState<ErgunResponse | null>(null);

  useEffect(() => {
    simulateErgun(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-cyan-300">
          Packed-Bed Pressure Drop &amp; Ergun Equation Rig
        </h3>
        {res && (
          <span className="px-2 py-1 text-xs font-medium rounded bg-cyan-900/60 text-cyan-300 border border-cyan-700">
            {res.flow_regime}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Bed Length (m)</span>
          <input
            type="number"
            step="0.5"
            value={req.bed_length_m}
            onChange={(e) => setReq({ ...req, bed_length_m: Number(e.target.value) || 0.5 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Particle Dia (mm)</span>
          <input
            type="number"
            step="0.5"
            value={req.particle_diameter_mm}
            onChange={(e) => setReq({ ...req, particle_diameter_mm: Number(e.target.value) || 0.5 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Velocity v0 (m/s)</span>
          <input
            type="number"
            step="0.05"
            value={req.superficial_velocity_m_s}
            onChange={(e) => setReq({ ...req, superficial_velocity_m_s: Number(e.target.value) || 0.05 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Pressure Drop (dP)</div>
            <div className="text-cyan-300 font-semibold">{res.pressure_drop_pa} Pa</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Particle Re_p</div>
            <div className="text-emerald-300 font-semibold">{res.particle_reynolds}</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Viscous Grad</div>
            <div className="text-slate-200 font-semibold">{res.viscous_term_pa_m} Pa/m</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Inertial Grad</div>
            <div className="text-amber-300 font-semibold">{res.inertial_term_pa_m} Pa/m</div>
          </div>
        </div>
      )}
    </div>
  );
};
