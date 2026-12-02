import React, { useState, useEffect } from 'react';
import { simulateBatchDistillation } from '../../../services/batchDistillationService';
import type {
  BatchDistillationRequest,
  BatchDistillationResponse,
} from '../../../types/batchDistillation';

export const BatchDistillationWorkstation: React.FC = () => {
  const [req, setReq] = useState<BatchDistillationRequest>({
    initial_charge_mol: 100,
    initial_mole_fraction: 0.5,
    final_mole_fraction: 0.15,
    relative_volatility: 2.5,
  });
  const [res, setRes] = useState<BatchDistillationResponse | null>(null);

  useEffect(() => {
    simulateBatchDistillation(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <h3 className="text-lg font-semibold text-cyan-300">
        Batch Distillation &amp; Rayleigh Equation Rig
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Charge W0 (mol)</span>
          <input
            type="number"
            value={req.initial_charge_mol}
            onChange={(e) => setReq({ ...req, initial_charge_mol: Number(e.target.value) || 10 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Initial x0</span>
          <input
            type="number"
            step="0.05"
            value={req.initial_mole_fraction}
            onChange={(e) => setReq({ ...req, initial_mole_fraction: Number(e.target.value) || 0.2 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Final x_W</span>
          <input
            type="number"
            step="0.05"
            value={req.final_mole_fraction}
            onChange={(e) => setReq({ ...req, final_mole_fraction: Number(e.target.value) || 0.05 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Volatility (alpha)</span>
          <input
            type="number"
            step="0.1"
            value={req.relative_volatility}
            onChange={(e) => setReq({ ...req, relative_volatility: Number(e.target.value) || 1.2 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Distillate (D)</div>
            <div className="text-cyan-300 font-semibold">{res.distillate_moles} mol</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Residue (W)</div>
            <div className="text-slate-200 font-semibold">{res.residue_moles} mol</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Avg x_D</div>
            <div className="text-emerald-300 font-semibold">{res.avg_distillate_mole_fraction}</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Recovery</div>
            <div className="text-amber-300 font-semibold">{(res.recovery_fraction * 100).toFixed(1)}%</div>
          </div>
        </div>
      )}
    </div>
  );
};
