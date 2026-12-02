import React, { useEffect, useState } from 'react';
import { eisImpedanceService } from '../../../services/eisImpedanceService';
import type { EisSimulationResponse } from '../../../types/eisImpedance';

export const EisImpedanceWorkstation: React.FC = () => {
  const [rs, setRs] = useState(12);
  const [rct, setRct] = useState(150);
  const [cdl, setCdl] = useState(25);
  const [sigma, setSigma] = useState(18);
  const [result, setResult] = useState<EisSimulationResponse | null>(null);

  useEffect(() => {
    void eisImpedanceService
      .simulate({
        rs_ohm: rs,
        rct_ohm: rct,
        cdl_uf: cdl,
        warburg_sigma: sigma,
        freq_min_hz: 0.05,
        freq_max_hz: 100000,
      })
      .then(setResult);
  }, [rs, rct, cdl, sigma]);

  return (
    <div className="space-y-4 rounded-xl border border-slate-700/60 bg-slate-900/70 p-5 text-slate-100">
      <div>
        <h2 className="text-lg font-semibold text-teal-300">
          Electrochemical Impedance Spectroscopy (EIS) &amp; Randles Circuit
        </h2>
        <p className="text-xs text-slate-400">
          Nyquist semicircle (Rs, Rct, Cdl) &amp; Warburg diffusion tail across 0.05 Hz – 100 kHz
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <label className="text-xs">
          <span className="mb-1 block text-slate-400">Rs (Solution): {rs} Ω</span>
          <input
            type="range"
            min={1}
            max={100}
            value={rs}
            onChange={(e) => setRs(Number(e.target.value))}
            className="w-full accent-teal-400"
          />
        </label>
        <label className="text-xs">
          <span className="mb-1 block text-slate-400">Rct (Charge Transfer): {rct} Ω</span>
          <input
            type="range"
            min={10}
            max={500}
            step={10}
            value={rct}
            onChange={(e) => setRct(Number(e.target.value))}
            className="w-full accent-teal-400"
          />
        </label>
        <label className="text-xs">
          <span className="mb-1 block text-slate-400">Cdl (Double Layer): {cdl} µF</span>
          <input
            type="range"
            min={5}
            max={200}
            step={5}
            value={cdl}
            onChange={(e) => setCdl(Number(e.target.value))}
            className="w-full accent-teal-400"
          />
        </label>
        <label className="text-xs">
          <span className="mb-1 block text-slate-400">Warburg σ: {sigma} Ω·s⁻⁰·⁵</span>
          <input
            type="range"
            min={0}
            max={100}
            value={sigma}
            onChange={(e) => setSigma(Number(e.target.value))}
            className="w-full accent-teal-400"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-lg bg-slate-800/80 p-3">
            <div className="text-xs text-slate-400">Characteristic Freq (fc)</div>
            <div className="text-lg font-semibold text-teal-300">
              {result.characteristic_freq_hz} Hz
            </div>
          </div>
          <div className="rounded-lg bg-slate-800/80 p-3">
            <div className="text-xs text-slate-400">Peak -Z&apos;&apos; (Rct / 2)</div>
            <div className="text-lg font-semibold text-cyan-300">
              {result.semicircle_peak_neg_z_imag_ohm} Ω
            </div>
          </div>
          <div className="rounded-lg bg-slate-800/80 p-3">
            <div className="text-xs text-slate-400">Low-Freq Z&apos; (0.05 Hz)</div>
            <div className="text-lg font-semibold text-emerald-300">
              {result.low_freq_z_real_ohm} Ω
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
