import React, { useEffect, useState } from 'react';
import { polymerFloryService } from '../../../services/polymerFloryService';
import type { FloryHugginsResponse, PolymerSystemSpec } from '../../../types/polymerFlory';

export const PolymerFloryWorkstation: React.FC = () => {
  const [systems, setSystems] = useState<PolymerSystemSpec[]>([]);
  const [systemId, setSystemId] = useState('ps-cyclohexane');
  const [dp, setDp] = useState(1000);
  const [phi, setPhi] = useState(0.15);
  const [tempK, setTempK] = useState(315);
  const [schultzZ, setSchultzZ] = useState(2.0);
  const [result, setResult] = useState<FloryHugginsResponse | null>(null);

  useEffect(() => {
    void polymerFloryService.listSystems().then(setSystems);
  }, []);

  useEffect(() => {
    void polymerFloryService
      .analyze({
        system_id: systemId,
        degree_of_polymerization: dp,
        volume_fraction_polymer: phi,
        temperature_k: tempK,
        schultz_z: schultzZ,
      })
      .then(setResult);
  }, [systemId, dp, phi, tempK, schultzZ]);

  return (
    <div className="space-y-4 rounded-xl border border-slate-700/60 bg-slate-900/70 p-5 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-emerald-300">
            Polymer Molecular Weight &amp; Flory-Huggins Thermodynamics
          </h2>
          <p className="text-xs text-slate-400">
            Schulz-Zimm dispersity (PDI), Flory-Huggins χ(T) miscibility &amp; Mark-Houwink viscosity
          </p>
        </div>
        {result && (
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              result.miscible
                ? 'bg-emerald-500/20 text-emerald-200'
                : 'bg-rose-500/20 text-rose-200'
            }`}
          >
            {result.miscible ? 'Miscible Single Phase' : 'Phase Separation Regime'}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <label className="text-xs">
          <span className="mb-1 block text-slate-400">Polymer-Solvent System</span>
          <select
            value={systemId}
            onChange={(e) => setSystemId(e.target.value)}
            className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1.5 text-sm"
          >
            {systems.map((s) => (
              <option key={s.id} value={s.id}>
                {s.polymer} / {s.solvent}
              </option>
            ))}
          </select>
        </label>

        <label className="text-xs">
          <span className="mb-1 block text-slate-400">Degree of Polymerization (N): {dp}</span>
          <input
            type="range"
            min={50}
            max={5000}
            step={50}
            value={dp}
            onChange={(e) => setDp(Number(e.target.value))}
            className="w-full accent-emerald-400"
          />
        </label>

        <label className="text-xs">
          <span className="mb-1 block text-slate-400">Temperature: {tempK} K</span>
          <input
            type="range"
            min={250}
            max={400}
            value={tempK}
            onChange={(e) => setTempK(Number(e.target.value))}
            className="w-full accent-emerald-400"
          />
        </label>

        <label className="text-xs">
          <span className="mb-1 block text-slate-400">
            Schulz-Zimm z: {schultzZ.toFixed(1)} (φ={phi.toFixed(2)})
          </span>
          <input
            type="range"
            min={0.5}
            max={10}
            step={0.5}
            value={schultzZ}
            onChange={(e) => setSchultzZ(Number(e.target.value))}
            className="w-full accent-emerald-400"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="rounded-lg bg-slate-800/80 p-3">
            <div className="text-xs text-slate-400">Flory χ / χ_c</div>
            <div className="text-lg font-semibold text-cyan-300">
              {result.chi_parameter.toFixed(3)} / {result.chi_critical.toFixed(3)}
            </div>
          </div>
          <div className="rounded-lg bg-slate-800/80 p-3">
            <div className="text-xs text-slate-400">Mw / Mn (kg/mol)</div>
            <div className="text-lg font-semibold text-emerald-300">
              {(result.mw_g_mol / 1000).toFixed(1)} / {(result.mn_g_mol / 1000).toFixed(1)}
            </div>
          </div>
          <div className="rounded-lg bg-slate-800/80 p-3">
            <div className="text-xs text-slate-400">Dispersity (PDI)</div>
            <div className="text-lg font-semibold text-amber-300">{result.pdi.toFixed(2)}</div>
          </div>
          <div className="rounded-lg bg-slate-800/80 p-3">
            <div className="text-xs text-slate-400">Intrinsic Viscosity [η]</div>
            <div className="text-lg font-semibold text-purple-300">
              {result.intrinsic_viscosity_ml_g.toFixed(1)} mL/g
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
