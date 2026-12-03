import React, { useState, useEffect } from 'react';
import { simulatePipeFriction } from '../../../services/pipeFrictionService';
import type { PipeFrictionRequest, PipeFrictionResponse } from '../../../types/pipeFriction';

export const PipeFrictionWorkstation: React.FC = () => {
  const [req, setReq] = useState<PipeFrictionRequest>({
    pipe_diameter_mm: 100,
    pipe_length_m: 100,
    roughness_mm: 0.045,
    velocity_m_s: 2.0,
    fluid_density_kg_m3: 1000,
    fluid_viscosity_pa_s: 0.001,
  });
  const [res, setRes] = useState<PipeFrictionResponse | null>(null);

  useEffect(() => {
    simulatePipeFriction(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-cyan-300">
          Pipe Flow &amp; Colebrook-White Friction Factor Rig
        </h3>
        {res && (
          <span className="px-2 py-1 text-xs font-medium rounded bg-cyan-900/60 text-cyan-300 border border-cyan-700">
            {res.flow_regime}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Diameter D (mm)</span>
          <input
            type="number"
            value={req.pipe_diameter_mm}
            onChange={(e) => setReq({ ...req, pipe_diameter_mm: Number(e.target.value) || 10 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Velocity (m/s)</span>
          <input
            type="number"
            step="0.2"
            value={req.velocity_m_s}
            onChange={(e) => setReq({ ...req, velocity_m_s: Number(e.target.value) || 0.2 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Length L (m)</span>
          <input
            type="number"
            step="10"
            value={req.pipe_length_m}
            onChange={(e) => setReq({ ...req, pipe_length_m: Number(e.target.value) || 10 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Reynolds (Re)</div>
            <div className="text-cyan-300 font-semibold">{res.reynolds_number.toLocaleString()}</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Friction Factor (f_D)</div>
            <div className="text-emerald-300 font-semibold">{res.darcy_friction_factor}</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Pressure Drop</div>
            <div className="text-amber-300 font-semibold">{res.pressure_drop_kpa} kPa</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Head Loss</div>
            <div className="text-slate-200 font-semibold">{res.head_loss_m} m</div>
          </div>
        </div>
      )}
    </div>
  );
};
