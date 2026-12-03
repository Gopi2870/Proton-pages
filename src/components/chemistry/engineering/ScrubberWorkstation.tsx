import React, { useState, useEffect } from 'react';
import { simulateScrubber } from '../../../services/scrubberService';
import type { ScrubberRequest, ScrubberResponse } from '../../../types/scrubber';

export const ScrubberWorkstation: React.FC = () => {
  const [req, setReq] = useState<ScrubberRequest>({
    throat_velocity_m_s: 65,
    liquid_to_gas_ratio_l_m3: 1.2,
    particle_diameter_um: 1.5,
    particle_density_kg_m3: 2200,
    gas_viscosity_pa_s: 1.8e-5,
  });
  const [res, setRes] = useState<ScrubberResponse | null>(null);

  useEffect(() => {
    simulateScrubber(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <h3 className="text-lg font-semibold text-cyan-300">
        Venturi Wet Scrubber &amp; Particulate Collection Rig
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Throat Velocity (m/s)</span>
          <input
            type="number"
            step="5"
            value={req.throat_velocity_m_s}
            onChange={(e) => setReq({ ...req, throat_velocity_m_s: Number(e.target.value) || 20 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">L/G Ratio (L/m3)</span>
          <input
            type="number"
            step="0.2"
            value={req.liquid_to_gas_ratio_l_m3}
            onChange={(e) => setReq({ ...req, liquid_to_gas_ratio_l_m3: Number(e.target.value) || 0.2 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Particle Dia (um)</span>
          <input
            type="number"
            step="0.5"
            value={req.particle_diameter_um}
            onChange={(e) => setReq({ ...req, particle_diameter_um: Number(e.target.value) || 0.2 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Collection Eff</div>
            <div className="text-emerald-300 font-semibold">{(res.collection_efficiency * 100).toFixed(1)}%</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Pressure Drop</div>
            <div className="text-cyan-300 font-semibold">{res.pressure_drop_kpa} kPa</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Penetration</div>
            <div className="text-amber-300 font-semibold">{res.outlet_penetration_pct}%</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Droplet Sauter d32</div>
            <div className="text-slate-200 font-semibold">{res.sauter_droplet_um} um</div>
          </div>
        </div>
      )}
    </div>
  );
};
