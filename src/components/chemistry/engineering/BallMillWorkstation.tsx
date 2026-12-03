import React, { useState, useEffect } from 'react';
import { simulateBallMill } from '../../../services/ballMillService';
import type { BallMillRequest, BallMillResponse } from '../../../types/ballMill';

export const BallMillWorkstation: React.FC = () => {
  const [req, setReq] = useState<BallMillRequest>({
    bond_work_index_kwh_t: 14.5,
    feed_p80_um: 12000,
    product_p80_um: 150,
    throughput_tph: 120,
    mill_efficiency: 0.9,
  });
  const [res, setRes] = useState<BallMillResponse | null>(null);

  useEffect(() => {
    simulateBallMill(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <h3 className="text-lg font-semibold text-cyan-300">
        Ball Mill &amp; Bond Work Index Comminution Rig
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Work Index W_i (kWh/t)</span>
          <input
            type="number"
            step="0.5"
            value={req.bond_work_index_kwh_t}
            onChange={(e) => setReq({ ...req, bond_work_index_kwh_t: Number(e.target.value) || 5 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Product P80 (um)</span>
          <input
            type="number"
            step="10"
            value={req.product_p80_um}
            onChange={(e) => setReq({ ...req, product_p80_um: Number(e.target.value) || 20 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Throughput (tph)</span>
          <input
            type="number"
            step="10"
            value={req.throughput_tph}
            onChange={(e) => setReq({ ...req, throughput_tph: Number(e.target.value) || 10 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Specific Energy</div>
            <div className="text-cyan-300 font-semibold">{res.specific_energy_kwh_t} kWh/t</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Motor Power</div>
            <div className="text-emerald-300 font-semibold">{res.motor_power_kw} kW</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Shaft Power</div>
            <div className="text-slate-200 font-semibold">{res.shaft_power_kw} kW</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Reduction Ratio</div>
            <div className="text-amber-300 font-semibold">{res.reduction_ratio}:1</div>
          </div>
        </div>
      )}
    </div>
  );
};
