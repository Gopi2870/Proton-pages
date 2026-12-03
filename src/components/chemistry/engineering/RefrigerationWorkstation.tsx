import React, { useState, useEffect } from 'react';
import { simulateRefrigeration } from '../../../services/refrigerationService';
import type { RefrigerationRequest, RefrigerationResponse } from '../../../types/refrigeration';

export const RefrigerationWorkstation: React.FC = () => {
  const [req, setReq] = useState<RefrigerationRequest>({
    evaporator_temp_c: -10,
    condenser_temp_c: 40,
    cooling_load_kw: 50,
    carnot_fraction: 0.62,
  });
  const [res, setRes] = useState<RefrigerationResponse | null>(null);

  useEffect(() => {
    simulateRefrigeration(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <h3 className="text-lg font-semibold text-cyan-300">
        Vapor-Compression Refrigeration &amp; Carnot COP Rig
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Evaporator T_L (C)</span>
          <input
            type="number"
            step="2"
            value={req.evaporator_temp_c}
            onChange={(e) => setReq({ ...req, evaporator_temp_c: Number(e.target.value) || -10 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Condenser T_H (C)</span>
          <input
            type="number"
            step="2"
            value={req.condenser_temp_c}
            onChange={(e) => setReq({ ...req, condenser_temp_c: Number(e.target.value) || 35 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Cooling Load (kW)</span>
          <input
            type="number"
            step="5"
            value={req.cooling_load_kw}
            onChange={(e) => setReq({ ...req, cooling_load_kw: Number(e.target.value) || 10 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Actual COP</div>
            <div className="text-cyan-300 font-semibold">{res.actual_cop}</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Carnot COP</div>
            <div className="text-emerald-300 font-semibold">{res.carnot_cop}</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Compressor Power</div>
            <div className="text-amber-300 font-semibold">{res.compressor_power_kw} kW</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Refrigeration Tons</div>
            <div className="text-slate-200 font-semibold">{res.tons_of_refrigeration} TR</div>
          </div>
        </div>
      )}
    </div>
  );
};
