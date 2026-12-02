import React, { useEffect, useState } from 'react';
import { adsorptionIsothermService } from '../../../services/adsorptionIsothermService';
import type { AdsorptionResponse } from '../../../types/adsorptionIsotherm';

export const AdsorptionIsothermWorkstation: React.FC = () => {
  const [model, setModel] = useState<'langmuir' | 'freundlich' | 'bet'>('langmuir');
  const [qMax, setQMax] = useState(120);
  const [kL, setKL] = useState(2.5);
  const [vMono, setVMono] = useState(45);
  const [result, setResult] = useState<AdsorptionResponse | null>(null);

  useEffect(() => {
    void adsorptionIsothermService
      .simulate({
        model,
        q_max_mg_g: qMax,
        k_l_bar_inv: kL,
        k_f: 35,
        n_freundlich: 2.2,
        c_bet: 85,
        v_mono_cm3_g: vMono,
        max_pressure_bar: 1.0,
      })
      .then(setResult);
  }, [model, qMax, kL, vMono]);

  return (
    <div className="space-y-4 rounded-xl border border-slate-700/60 bg-slate-900/70 p-5 text-slate-100">
      <div>
        <h2 className="text-lg font-semibold text-lime-300">
          Adsorption Isotherms &amp; BET Surface Area Lab
        </h2>
        <p className="text-xs text-slate-400">
          Langmuir monolayer saturation, Freundlich heterogeneity &amp; N₂ BET specific surface area
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <label className="text-xs">
          <span className="mb-1 block text-slate-400">Isotherm Model</span>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value as 'langmuir' | 'freundlich' | 'bet')}
            className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1.5 text-sm"
          >
            <option value="langmuir">Langmuir</option>
            <option value="freundlich">Freundlich</option>
            <option value="bet">BET (77 K N₂)</option>
          </select>
        </label>
        <label className="text-xs">
          <span className="mb-1 block text-slate-400">q_max: {qMax} mg/g</span>
          <input
            type="range"
            min={20}
            max={400}
            step={10}
            value={qMax}
            onChange={(e) => setQMax(Number(e.target.value))}
            className="w-full accent-lime-400"
          />
        </label>
        <label className="text-xs">
          <span className="mb-1 block text-slate-400">K_L: {kL.toFixed(1)} bar⁻¹</span>
          <input
            type="range"
            min={0.5}
            max={20}
            step={0.5}
            value={kL}
            onChange={(e) => setKL(Number(e.target.value))}
            className="w-full accent-lime-400"
          />
        </label>
        <label className="text-xs">
          <span className="mb-1 block text-slate-400">V_m (BET): {vMono} cm³/g</span>
          <input
            type="range"
            min={5}
            max={200}
            step={5}
            value={vMono}
            onChange={(e) => setVMono(Number(e.target.value))}
            className="w-full accent-lime-400"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-lg bg-slate-800/80 p-3">
            <div className="text-xs text-slate-400">BET Surface Area</div>
            <div className="text-lg font-semibold text-lime-300">
              {result.bet_surface_area_m2_g} m²/g
            </div>
          </div>
          <div className="rounded-lg bg-slate-800/80 p-3">
            <div className="text-xs text-slate-400">Half-Saturation P₁/₂</div>
            <div className="text-lg font-semibold text-cyan-300">
              {result.half_saturation_pressure_bar} bar
            </div>
          </div>
          <div className="rounded-lg bg-slate-800/80 p-3">
            <div className="text-xs text-slate-400">Max Uptake</div>
            <div className="text-lg font-semibold text-emerald-300">
              {result.points[result.points.length - 1]?.uptake ?? 0}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
