import React, { useState, useEffect } from 'react';
import { simulateEsp } from '../../../services/espService';
import type { EspRequest, EspResponse } from '../../../types/esp';

export const EspWorkstation: React.FC = () => {
  const [req, setReq] = useState<EspRequest>({
    collection_area_m2: 1200,
    gas_flow_m3_s: 45,
    migration_velocity_m_s: 0.12,
  });
  const [res, setRes] = useState<EspResponse | null>(null);

  useEffect(() => {
    simulateEsp(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <h3 className="text-lg font-semibold text-cyan-300">
        Electrostatic Precipitator (ESP) &amp; Deutsch-Anderson Rig
      </h3>

      <div className="grid grid-cols-3 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Plate Area A (m2)</span>
          <input
            type="number"
            step="100"
            value={req.collection_area_m2}
            onChange={(e) => setReq({ ...req, collection_area_m2: Number(e.target.value) || 100 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Gas Flow Q (m3/s)</span>
          <input
            type="number"
            step="5"
            value={req.gas_flow_m3_s}
            onChange={(e) => setReq({ ...req, gas_flow_m3_s: Number(e.target.value) || 5 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Migration Vel w (m/s)</span>
          <input
            type="number"
            step="0.01"
            value={req.migration_velocity_m_s}
            onChange={(e) => setReq({ ...req, migration_velocity_m_s: Number(e.target.value) || 0.02 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Collection Eff</div>
            <div className="text-emerald-300 font-semibold">{res.collection_efficiency_pct}%</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">SCA (A/Q)</div>
            <div className="text-cyan-300 font-semibold">{res.specific_collection_area_s_m} s/m</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Penetration</div>
            <div className="text-amber-300 font-semibold">{res.outlet_penetration_pct}%</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Deutsch Exponent</div>
            <div className="text-slate-200 font-semibold">{res.deutsch_exponent}</div>
          </div>
        </div>
      )}
    </div>
  );
};
