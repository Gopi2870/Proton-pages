import React, { useState, useEffect } from 'react';
import { simulateControlValve } from '../../../services/controlValveService';
import type { ControlValveRequest, ControlValveResponse } from '../../../types/controlValve';

export const ControlValveWorkstation: React.FC = () => {
  const [req, setReq] = useState<ControlValveRequest>({
    flow_rate_m3_h: 40,
    pressure_drop_bar: 1.5,
    specific_gravity: 1.0,
    valve_opening_pct: 70,
    rangeability_r: 50,
  });
  const [res, setRes] = useState<ControlValveResponse | null>(null);

  useEffect(() => {
    simulateControlValve(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <h3 className="text-lg font-semibold text-cyan-300">
        Control Valve Sizing (Cv) &amp; Inherent Characteristics Rig
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Flow Rate Q (m3/h)</span>
          <input
            type="number"
            step="5"
            value={req.flow_rate_m3_h}
            onChange={(e) => setReq({ ...req, flow_rate_m3_h: Number(e.target.value) || 5 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Pressure Drop dP (bar)</span>
          <input
            type="number"
            step="0.2"
            value={req.pressure_drop_bar}
            onChange={(e) => setReq({ ...req, pressure_drop_bar: Number(e.target.value) || 0.2 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Valve Opening (%)</span>
          <input
            type="number"
            min="5"
            max="100"
            value={req.valve_opening_pct}
            onChange={(e) => setReq({ ...req, valve_opening_pct: Math.min(100, Math.max(5, Number(e.target.value) || 10)) })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Required Cv</div>
            <div className="text-cyan-300 font-semibold">{res.required_cv_gpm}</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Required Kv</div>
            <div className="text-emerald-300 font-semibold">{res.required_kv_m3_h}</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Equal-% Flow</div>
            <div className="text-amber-300 font-semibold">{(res.equal_pct_flow_fraction * 100).toFixed(1)}%</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Linear Flow</div>
            <div className="text-slate-200 font-semibold">{(res.linear_flow_fraction * 100).toFixed(1)}%</div>
          </div>
        </div>
      )}
    </div>
  );
};
