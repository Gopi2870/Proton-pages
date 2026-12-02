import React, { useState, useEffect } from 'react';
import { simulateLeaching } from '../../../services/leachingService';
import type { LeachingRequest, LeachingResponse } from '../../../types/leaching';

export const LeachingWorkstation: React.FC = () => {
  const [req, setReq] = useState<LeachingRequest>({
    particle_radius_mm: 2.0,
    effective_diffusivity_m2_s: 1.5e-9,
    reactant_conc_mol_m3: 1000,
    solid_density_mol_m3: 25000,
    stoich_coeff_b: 1.0,
    reaction_time_min: 30,
  });
  const [res, setRes] = useState<LeachingResponse | null>(null);

  useEffect(() => {
    simulateLeaching(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <h3 className="text-lg font-semibold text-cyan-300">
        Solid-Liquid Leaching &amp; Shrinking-Core Rig
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Particle Radius (mm)</span>
          <input
            type="number"
            step="0.2"
            value={req.particle_radius_mm}
            onChange={(e) => setReq({ ...req, particle_radius_mm: Number(e.target.value) || 0.5 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Lixiviant Conc (mol/m3)</span>
          <input
            type="number"
            step="100"
            value={req.reactant_conc_mol_m3}
            onChange={(e) => setReq({ ...req, reactant_conc_mol_m3: Number(e.target.value) || 100 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Leaching Time (min)</span>
          <input
            type="number"
            step="5"
            value={req.reaction_time_min}
            onChange={(e) => setReq({ ...req, reaction_time_min: Number(e.target.value) || 1 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Conversion (X_B)</div>
            <div className="text-emerald-300 font-semibold">{(res.conversion_fraction * 100).toFixed(1)}%</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Complete Time (tau)</div>
            <div className="text-cyan-300 font-semibold">{res.tau_complete_min} min</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Core Radius</div>
            <div className="text-slate-200 font-semibold">{res.unreacted_core_radius_mm} mm</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Ash Layer</div>
            <div className="text-amber-300 font-semibold">{res.ash_layer_thickness_mm} mm</div>
          </div>
        </div>
      )}
    </div>
  );
};
