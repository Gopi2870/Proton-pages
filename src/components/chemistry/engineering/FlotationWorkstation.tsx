import React, { useState, useEffect } from 'react';
import { simulateFlotation } from '../../../services/flotationService';
import type { FlotationRequest, FlotationResponse } from '../../../types/flotation';

export const FlotationWorkstation: React.FC = () => {
  const [req, setReq] = useState<FlotationRequest>({
    rate_constant_min_inv: 0.45,
    residence_time_min: 4.0,
    num_cells_in_series: 4,
    max_recovery_fraction: 0.92,
    feed_grade_pct: 1.5,
  });
  const [res, setRes] = useState<FlotationResponse | null>(null);

  useEffect(() => {
    simulateFlotation(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <h3 className="text-lg font-semibold text-cyan-300">
        Froth Flotation Cell &amp; First-Order Kinetics Rig
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Rate Constant k (1/min)</span>
          <input
            type="number"
            step="0.05"
            value={req.rate_constant_min_inv}
            onChange={(e) => setReq({ ...req, rate_constant_min_inv: Number(e.target.value) || 0.1 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Residence Time (min)</span>
          <input
            type="number"
            step="0.5"
            value={req.residence_time_min}
            onChange={(e) => setReq({ ...req, residence_time_min: Number(e.target.value) || 1 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Cells in Series (N)</span>
          <input
            type="number"
            min="1"
            max="20"
            value={req.num_cells_in_series}
            onChange={(e) => setReq({ ...req, num_cells_in_series: Math.max(1, Number(e.target.value) || 1) })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Bank Recovery</div>
            <div className="text-emerald-300 font-semibold">{(res.bank_recovery_fraction * 100).toFixed(1)}%</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Single-Cell Recovery</div>
            <div className="text-cyan-300 font-semibold">{(res.single_cell_recovery * 100).toFixed(1)}%</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Tailings Grade</div>
            <div className="text-amber-300 font-semibold">{res.tailings_grade_pct}%</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Enrichment Ratio</div>
            <div className="text-slate-200 font-semibold">{res.enrichment_ratio}x</div>
          </div>
        </div>
      )}
    </div>
  );
};
