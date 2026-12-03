import React, { useState, useEffect } from 'react';
import { simulateMsmpr } from '../../../services/msmprService';
import type { MsmprRequest, MsmprResponse } from '../../../types/msmpr';

export const MsmprWorkstation: React.FC = () => {
  const [req, setReq] = useState<MsmprRequest>({
    growth_rate_um_min: 2.5,
    residence_time_min: 45,
    nucleation_rate_num_m3_min: 1e8,
    crystal_density_kg_m3: 1770,
    shape_factor_kv: 0.5236,
  });
  const [res, setRes] = useState<MsmprResponse | null>(null);

  useEffect(() => {
    simulateMsmpr(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <h3 className="text-lg font-semibold text-cyan-300">
        MSMPR Crystallizer &amp; Population Balance Rig
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Growth Rate G (um/min)</span>
          <input
            type="number"
            step="0.5"
            value={req.growth_rate_um_min}
            onChange={(e) => setReq({ ...req, growth_rate_um_min: Number(e.target.value) || 0.5 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Residence Time tau (min)</span>
          <input
            type="number"
            step="5"
            value={req.residence_time_min}
            onChange={(e) => setReq({ ...req, residence_time_min: Number(e.target.value) || 5 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Crystal Density (kg/m3)</span>
          <input
            type="number"
            step="50"
            value={req.crystal_density_kg_m3}
            onChange={(e) => setReq({ ...req, crystal_density_kg_m3: Number(e.target.value) || 500 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Dominant Size (L_D)</div>
            <div className="text-cyan-300 font-semibold">{res.dominant_crystal_size_um} um</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Mean Size (L_avg)</div>
            <div className="text-emerald-300 font-semibold">{res.mean_crystal_size_um} um</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Magma Density (M_T)</div>
            <div className="text-amber-300 font-semibold">{res.magma_density_kg_m3} kg/m3</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Nuclei Density (n0)</div>
            <div className="text-slate-200 font-semibold">{res.nuclei_density_n0_num_m4.toExponential(2)}</div>
          </div>
        </div>
      )}
    </div>
  );
};
