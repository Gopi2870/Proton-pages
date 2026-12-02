import React, { useState, useEffect } from 'react';
import { simulateRotaryFilter } from '../../../services/rotaryFilterService';
import type { RotaryFilterRequest, RotaryFilterResponse } from '../../../types/rotaryFilter';

export const RotaryFilterWorkstation: React.FC = () => {
  const [req, setReq] = useState<RotaryFilterRequest>({
    pressure_drop_kpa: 65,
    drum_area_m2: 12,
    submergence_fraction: 0.35,
    cycle_time_s: 120,
    slurry_conc_kg_m3: 45,
    cake_resistance_m_kg: 2.0e10,
    viscosity_pa_s: 0.001,
  });
  const [res, setRes] = useState<RotaryFilterResponse | null>(null);

  useEffect(() => {
    simulateRotaryFilter(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <h3 className="text-lg font-semibold text-cyan-300">
        Rotary Vacuum Drum Filter &amp; Cake Filtration Rig
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Vacuum dP (kPa)</span>
          <input
            type="number"
            value={req.pressure_drop_kpa}
            onChange={(e) => setReq({ ...req, pressure_drop_kpa: Number(e.target.value) || 10 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Drum Area (m2)</span>
          <input
            type="number"
            value={req.drum_area_m2}
            onChange={(e) => setReq({ ...req, drum_area_m2: Number(e.target.value) || 1 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Cycle Time (s)</span>
          <input
            type="number"
            value={req.cycle_time_s}
            onChange={(e) => setReq({ ...req, cycle_time_s: Number(e.target.value) || 10 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Filtrate Rate</div>
            <div className="text-cyan-300 font-semibold">{res.filtrate_flow_rate_m3_h} m3/h</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Cake Production</div>
            <div className="text-emerald-300 font-semibold">{res.cake_production_kg_h} kg/h</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Cycle Volume</div>
            <div className="text-slate-200 font-semibold">{res.filtrate_volume_per_cycle_m3} m3</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Cake Thickness</div>
            <div className="text-amber-300 font-semibold">{res.cake_thickness_mm} mm</div>
          </div>
        </div>
      )}
    </div>
  );
};
