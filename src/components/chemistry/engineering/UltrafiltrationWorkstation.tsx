import React, { useState, useEffect } from 'react';
import { simulateUltrafiltration } from '../../../services/ultrafiltrationService';
import type { UltrafiltrationRequest, UltrafiltrationResponse } from '../../../types/ultrafiltration';

export const UltrafiltrationWorkstation: React.FC = () => {
  const [req, setReq] = useState<UltrafiltrationRequest>({
    transmembrane_pressure_kpa: 150,
    membrane_resistance_m_inv: 1.2e12,
    viscosity_pa_s: 0.001,
    mass_transfer_coeff_m_s: 2.5e-5,
    bulk_concentration_g_l: 15,
    gel_concentration_g_l: 220,
  });
  const [res, setRes] = useState<UltrafiltrationResponse | null>(null);

  useEffect(() => {
    simulateUltrafiltration(req).then(setRes);
  }, [req]);

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-700 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-cyan-300">
          Ultrafiltration &amp; Gel-Layer Polarization Rig
        </h3>
        {res && (
          <span
            className={`px-2 py-1 text-xs font-medium rounded ${
              res.is_gel_polarized
                ? 'bg-amber-900/60 text-amber-300 border border-amber-600'
                : 'bg-emerald-900/60 text-emerald-300 border border-emerald-600'
            }`}
          >
            {res.is_gel_polarized ? 'Gel-Layer Limited' : 'Pressure Controlled'}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">TMP (kPa)</span>
          <input
            type="number"
            value={req.transmembrane_pressure_kpa}
            onChange={(e) => setReq({ ...req, transmembrane_pressure_kpa: Number(e.target.value) || 10 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Bulk Conc (g/L)</span>
          <input
            type="number"
            value={req.bulk_concentration_g_l}
            onChange={(e) => setReq({ ...req, bulk_concentration_g_l: Number(e.target.value) || 1 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Gel Conc (g/L)</span>
          <input
            type="number"
            value={req.gel_concentration_g_l}
            onChange={(e) => setReq({ ...req, gel_concentration_g_l: Number(e.target.value) || 50 })}
            className="bg-slate-800 border border-slate-600 rounded px-2 py-1"
          />
        </label>
      </div>

      {res && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-sm">
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Operating Flux</div>
            <div className="text-cyan-300 font-semibold">{res.operating_flux_lmh} LMH</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Gel-Limited Flux</div>
            <div className="text-amber-300 font-semibold">{res.gel_limited_flux_lmh} LMH</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Wall Conc (C_w)</div>
            <div className="text-slate-200 font-semibold">{res.wall_concentration_g_l} g/L</div>
          </div>
          <div className="bg-slate-800/60 p-2 rounded">
            <div className="text-slate-400 text-xs">Polarization Modulus</div>
            <div className="text-slate-200 font-semibold">{res.polarization_modulus}x</div>
          </div>
        </div>
      )}
    </div>
  );
};
