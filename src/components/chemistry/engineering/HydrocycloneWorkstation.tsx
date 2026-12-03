import React, { useState, useEffect } from 'react';
import { simulateHydrocyclone } from '../../../services/hydrocycloneService';
import type { HydrocycloneRequest, HydrocycloneResponse } from '../../../types/hydrocyclone';

export const HydrocycloneWorkstation: React.FC = () => {
  const [req, setReq] = useState<HydrocycloneRequest>({
    cyclone_diameter_m: 0.25,
    inlet_pressure_kpa: 140,
    feed_solids_vol_pct: 12,
    particle_density_kg_m3: 2650,
    liquid_density_kg_m3: 1000,
    particle_diameter_um: 35,
  });
  const [res, setRes] = useState<HydrocycloneResponse | null>(null);

  useEffect(() => {
    simulateHydrocyclone(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <h3 className="text-lg font-semibold text-cyan-300">
        Hydrocyclone &amp; Plitt Cut-Size Separation Rig
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Diameter D_c (m)</span>
          <input
            type="number"
            step="0.05"
            value={req.cyclone_diameter_m}
            onChange={(e) => setReq({ ...req, cyclone_diameter_m: Number(e.target.value) || 0.1 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Inlet Pressure (kPa)</span>
          <input
            type="number"
            step="10"
            value={req.inlet_pressure_kpa}
            onChange={(e) => setReq({ ...req, inlet_pressure_kpa: Number(e.target.value) || 20 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Particle Size (um)</span>
          <input
            type="number"
            step="5"
            value={req.particle_diameter_um}
            onChange={(e) => setReq({ ...req, particle_diameter_um: Number(e.target.value) || 5 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Cut Size (d50c)</div>
            <div className="text-cyan-300 font-semibold">{res.cut_size_d50c_um} um</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Underflow Partition</div>
            <div className="text-emerald-300 font-semibold">{(res.underflow_partition_efficiency * 100).toFixed(1)}%</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Throughput (Q)</div>
            <div className="text-amber-300 font-semibold">{res.volumetric_throughput_m3_h} m3/h</div>
          </div>
        </div>
      )}
    </div>
  );
};
