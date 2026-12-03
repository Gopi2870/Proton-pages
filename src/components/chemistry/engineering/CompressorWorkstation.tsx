import React, { useState, useEffect } from 'react';
import { simulateCompressor } from '../../../services/compressorService';
import type { CompressorRequest, CompressorResponse } from '../../../types/compressor';

export const CompressorWorkstation: React.FC = () => {
  const [req, setReq] = useState<CompressorRequest>({
    suction_pressure_bar: 1.013,
    discharge_pressure_bar: 6.0,
    suction_temp_c: 25,
    molar_flow_kmol_h: 50,
    gamma_cp_cv: 1.4,
    isentropic_efficiency: 0.78,
  });
  const [res, setRes] = useState<CompressorResponse | null>(null);

  useEffect(() => {
    simulateCompressor(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <h3 className="text-lg font-semibold text-cyan-300">
        Gas Compressor &amp; Isentropic Efficiency Rig
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Discharge P2 (bar)</span>
          <input
            type="number"
            step="0.5"
            value={req.discharge_pressure_bar}
            onChange={(e) => setReq({ ...req, discharge_pressure_bar: Number(e.target.value) || 2 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Suction Temp (C)</span>
          <input
            type="number"
            step="5"
            value={req.suction_temp_c}
            onChange={(e) => setReq({ ...req, suction_temp_c: Number(e.target.value) || 0 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Flow (kmol/h)</span>
          <input
            type="number"
            step="5"
            value={req.molar_flow_kmol_h}
            onChange={(e) => setReq({ ...req, molar_flow_kmol_h: Number(e.target.value) || 5 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Shaft Power</div>
            <div className="text-cyan-300 font-semibold">{res.shaft_power_kw} kW</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Actual Outlet T2</div>
            <div className="text-amber-300 font-semibold">{res.actual_outlet_temp_c} C</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Isentropic T2s</div>
            <div className="text-emerald-300 font-semibold">{res.isentropic_outlet_temp_c} C</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Pressure Ratio</div>
            <div className="text-slate-200 font-semibold">{res.compression_ratio}:1</div>
          </div>
        </div>
      )}
    </div>
  );
};
