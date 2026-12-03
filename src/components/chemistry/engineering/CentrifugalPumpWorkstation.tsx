import React, { useState, useEffect } from 'react';
import { simulateCentrifugalPump } from '../../../services/centrifugalPumpService';
import type { CentrifugalPumpRequest, CentrifugalPumpResponse } from '../../../types/centrifugalPump';

export const CentrifugalPumpWorkstation: React.FC = () => {
  const [req, setReq] = useState<CentrifugalPumpRequest>({
    base_flow_m3_h: 120,
    base_head_m: 45,
    base_speed_rpm: 1450,
    target_speed_rpm: 1750,
    fluid_density_kg_m3: 1000,
    pump_efficiency: 0.78,
  });
  const [res, setRes] = useState<CentrifugalPumpResponse | null>(null);

  useEffect(() => {
    simulateCentrifugalPump(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <h3 className="text-lg font-semibold text-cyan-300">
        Centrifugal Pump &amp; Affinity Laws Rig
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Rated Flow Q1 (m3/h)</span>
          <input
            type="number"
            value={req.base_flow_m3_h}
            onChange={(e) => setReq({ ...req, base_flow_m3_h: Number(e.target.value) || 10 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Rated Head H1 (m)</span>
          <input
            type="number"
            value={req.base_head_m}
            onChange={(e) => setReq({ ...req, base_head_m: Number(e.target.value) || 5 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Target Speed N2 (rpm)</span>
          <input
            type="number"
            step="50"
            value={req.target_speed_rpm}
            onChange={(e) => setReq({ ...req, target_speed_rpm: Number(e.target.value) || 500 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Scaled Flow (Q2)</div>
            <div className="text-cyan-300 font-semibold">{res.scaled_flow_m3_h} m3/h</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Scaled Head (H2)</div>
            <div className="text-emerald-300 font-semibold">{res.scaled_head_m} m</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Brake Power</div>
            <div className="text-amber-300 font-semibold">{res.brake_power_kw} kW</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Speed Ratio</div>
            <div className="text-slate-200 font-semibold">{res.speed_ratio}x</div>
          </div>
        </div>
      )}
    </div>
  );
};
