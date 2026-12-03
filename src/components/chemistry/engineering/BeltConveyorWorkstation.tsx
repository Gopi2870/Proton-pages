import React, { useState, useEffect } from 'react';
import { simulateBeltConveyor } from '../../../services/beltConveyorService';
import type { BeltConveyorRequest, BeltConveyorResponse } from '../../../types/beltConveyor';

export const BeltConveyorWorkstation: React.FC = () => {
  const [req, setReq] = useState<BeltConveyorRequest>({
    mass_flow_tph: 450,
    conveyor_length_m: 180,
    lift_height_m: 18,
    belt_speed_m_s: 2.5,
    friction_factor_f: 0.022,
    drive_efficiency: 0.92,
  });
  const [res, setRes] = useState<BeltConveyorResponse | null>(null);

  useEffect(() => {
    simulateBeltConveyor(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <h3 className="text-lg font-semibold text-cyan-300">
        Belt Conveyor &amp; CEMA Bulk Solids Transport Rig
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Mass Flow (tph)</span>
          <input
            type="number"
            step="25"
            value={req.mass_flow_tph}
            onChange={(e) => setReq({ ...req, mass_flow_tph: Number(e.target.value) || 50 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Length (m)</span>
          <input
            type="number"
            step="10"
            value={req.conveyor_length_m}
            onChange={(e) => setReq({ ...req, conveyor_length_m: Number(e.target.value) || 20 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Lift Height (m)</span>
          <input
            type="number"
            step="2"
            value={req.lift_height_m}
            onChange={(e) => setReq({ ...req, lift_height_m: Math.max(0, Number(e.target.value) || 0) })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Motor Power</div>
            <div className="text-cyan-300 font-semibold">{res.motor_power_kw} kW</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Shaft Power</div>
            <div className="text-emerald-300 font-semibold">{res.total_shaft_power_kw} kW</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Belt Tension (T_e)</div>
            <div className="text-amber-300 font-semibold">{res.effective_belt_tension_kn} kN</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Lift Power</div>
            <div className="text-slate-200 font-semibold">{res.lift_power_kw} kW</div>
          </div>
        </div>
      )}
    </div>
  );
};
