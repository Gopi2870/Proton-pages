import React, { useEffect, useState } from 'react';
import { Microscope, Waves, CheckCircle2, Calculator } from 'lucide-react';
import { coupledSpectroscopyService } from '../../../services/coupledSpectroscopyService';
import {
  ElucidationVerifyResult,
  FormulaDbeResult,
  SpectralUnknownDetail,
  SpectralUnknownSummary,
} from '../../../types/coupledSpectroscopy';

export const CoupledSpectroscopyWorkstation: React.FC = () => {
  const [unknowns, setUnknowns] = useState<SpectralUnknownSummary[]>([]);
  const [activeId, setActiveId] = useState('unk-ester-c4h8o2');
  const [detail, setDetail] = useState<SpectralUnknownDetail | null>(null);
  const [spectrumTab, setSpectrumTab] = useState<'nmr' | 'ir' | 'ms'>('nmr');
  const [selectedCandidate, setSelectedCandidate] = useState('');
  const [verifyResult, setVerifyResult] = useState<ElucidationVerifyResult | null>(null);

  // Formula DBE calculator state
  const [carbon, setCarbon] = useState(8);
  const [hydrogen, setHydrogen] = useState(7);
  const [nitrogen, setNitrogen] = useState(0);
  const [oxygen, setOxygen] = useState(1);
  const [halogen, setHalogen] = useState(1);
  const [dbeResult, setDbeResult] = useState<FormulaDbeResult | null>(null);

  useEffect(() => {
    coupledSpectroscopyService.listUnknowns().then((list) => {
      if (list.length > 0) setUnknowns(list);
    });
  }, []);

  useEffect(() => {
    let mounted = true;
    setVerifyResult(null);
    setSelectedCandidate('');
    coupledSpectroscopyService.getUnknown(activeId).then((res) => {
      if (mounted) setDetail(res);
    });
    return () => {
      mounted = false;
    };
  }, [activeId]);

  useEffect(() => {
    let mounted = true;
    coupledSpectroscopyService
      .computeDbe({ carbon, hydrogen, nitrogen, oxygen, halogen })
      .then((res) => {
        if (mounted) setDbeResult(res);
      });
    return () => {
      mounted = false;
    };
  }, [carbon, hydrogen, nitrogen, oxygen, halogen]);

  const handleCheck = async () => {
    if (!detail || !selectedCandidate) return;
    const res = await coupledSpectroscopyService.verifyGuess(detail.id, selectedCandidate);
    setVerifyResult(res);
  };

  const renderNmrSvg = (sim: SpectralUnknownDetail) => {
    const pts = sim.nmrSpectrumCurve;
    if (pts.length === 0) return null;
    const w = 560;
    const h = 210;
    const sx = (ppm: number) => 36 + ((12 - ppm) / 12) * (w - 56);
    const maxY = Math.max(...pts.map((p) => p.y), 1);
    const sy = (y: number) => h - 28 - (y / maxY) * (h - 52);
    const path = pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${sx(p.x).toFixed(1)} ${sy(p.y).toFixed(1)}`)
      .join(' ');

    return (
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-52 rounded-xl bg-slate-950 border border-slate-800">
        <line x1={36} x2={w - 20} y1={h - 28} y2={h - 28} stroke="#475569" strokeWidth={1.2} />
        <path d={path} fill="none" stroke="#38bdf8" strokeWidth={1.8} />
        {[12, 10, 8, 6, 4, 2, 0].map((ppm) => (
          <text key={ppm} x={sx(ppm)} y={h - 10} textAnchor="middle" fill="#94a3b8" fontSize="10">
            {ppm}
          </text>
        ))}
        <text x={44} y={20} fill="#38bdf8" fontSize="11" fontWeight="bold">
          400 MHz 1H NMR Chemical Shift (delta ppm)
        </text>
      </svg>
    );
  };

  const renderIrSvg = (sim: SpectralUnknownDetail) => {
    const pts = sim.irSpectrumCurve;
    if (pts.length === 0) return null;
    const w = 560;
    const h = 210;
    const sx = (wn: number) => 36 + ((4000 - wn) / 3500) * (w - 56);
    const sy = (t: number) => h - 28 - (t / 100) * (h - 52);
    const path = pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${sx(p.x).toFixed(1)} ${sy(p.y).toFixed(1)}`)
      .join(' ');

    return (
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-52 rounded-xl bg-slate-950 border border-slate-800">
        <path d={path} fill="none" stroke="#10b981" strokeWidth={2} />
        {[4000, 3000, 2000, 1500, 1000, 500].map((wn) => (
          <text key={wn} x={sx(wn)} y={h - 10} textAnchor="middle" fill="#94a3b8" fontSize="10">
            {wn}
          </text>
        ))}
        <text x={44} y={20} fill="#10b981" fontSize="11" fontWeight="bold">
          FTIR % Transmittance vs Wavenumber (cm^-1)
        </text>
      </svg>
    );
  };

  return (
    <div className="space-y-4">
      <div className="bg-surface-container-lowest border border-surface-container-low rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-on-surface flex items-center gap-2">
            <Microscope className="w-5 h-5 text-primary" />
            Coupled NMR + FTIR + EI-MS Unknowns Elucidation Lab
          </h2>
          <p className="text-xs text-on-surface-variant">
            Deduce molecular structures from synchronized 400 MHz 1H NMR multiplets, infrared stretches, MS isotope patterns, and DBE.
          </p>
        </div>

        <select
          value={activeId}
          onChange={(e) => setActiveId(e.target.value)}
          className="px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container text-xs font-semibold"
        >
          {unknowns.map((u) => (
            <option key={u.id} value={u.id}>
              {u.title} ({u.difficulty})
            </option>
          ))}
        </select>
      </div>

      {detail && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left: Spectrum Viewer */}
          <div className="lg:col-span-8 bg-surface-container-lowest border border-surface-container-low rounded-xl p-5 space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-on-surface">{detail.title}</h3>
                <span className="font-mono text-outline">
                  Formula: {detail.formula} • DBE (IHD): {detail.dbe} • Spectrometer: {detail.spectrometerFreqMhz} MHz
                </span>
              </div>
              <div className="flex bg-surface-container-low p-1 rounded-lg gap-1">
                {(['nmr', 'ir', 'ms'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSpectrumTab(t)}
                    className={`px-3 py-1 rounded-md font-semibold uppercase ${
                      spectrumTab === t ? 'bg-primary text-on-primary' : 'text-on-surface-variant'
                    }`}
                  >
                    {t === 'nmr' ? '1H NMR' : t === 'ir' ? 'FTIR' : 'EI-MS'}
                  </button>
                ))}
              </div>
            </div>

            {spectrumTab === 'nmr' && (
              <div className="space-y-3">
                {renderNmrSvg(detail)}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {detail.nmrMultiplets.map((m, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-surface-container-low border border-surface-container flex justify-between">
                      <div>
                        <span className="font-mono font-bold text-primary">{m.shiftPpm} ppm</span> ({m.multiplicity}, {m.integrationH}H)
                      </div>
                      <span className="text-outline font-mono">{m.jCouplingHz > 0 ? `J = ${m.jCouplingHz} Hz` : 'Singlet'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {spectrumTab === 'ir' && (
              <div className="space-y-3">
                {renderIrSvg(detail)}
                <div className="space-y-1.5">
                  {detail.irPeaks.map((p, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-surface-container-low border border-surface-container flex justify-between">
                      <span className="font-semibold">{p.bondAssignment}</span>
                      <span className="font-mono text-emerald-500 font-bold">{p.wavenumberCm1} cm^-1 ({p.shape})</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {spectrumTab === 'ms' && (
              <div className="space-y-2">
                <div className="font-semibold text-on-surface flex items-center gap-1.5">
                  <Waves className="w-4 h-4 text-primary" /> Electron-Ionization Fragmentation Ladder
                </div>
                {detail.msPeaks.map((m) => (
                  <div key={m.mz} className="p-2.5 rounded-lg bg-surface-container-low border border-surface-container space-y-1">
                    <div className="flex justify-between font-mono">
                      <span className="font-bold text-on-surface">m/z {m.mz} ({m.relativeIntensity}%)</span>
                      <span className="text-outline">{m.annotation}</span>
                    </div>
                    <div className="h-2 rounded bg-surface-container-high overflow-hidden">
                      <div className="h-full bg-primary" style={{ width: `${m.relativeIntensity}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right: Structure Identification + DBE Checker */}
          <div className="lg:col-span-4 space-y-4 text-xs">
            <div className="bg-surface-container-lowest border border-surface-container-low rounded-xl p-4 space-y-3">
              <h4 className="text-sm font-bold text-on-surface flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Identify Unknown Structure
              </h4>
              <div className="space-y-2">
                {detail.candidateStructures.map((cand) => (
                  <label
                    key={cand}
                    className={`block p-2.5 rounded-lg border cursor-pointer ${
                      selectedCandidate === cand ? 'bg-primary-fixed/20 border-primary font-semibold' : 'bg-surface-container-low border-surface-container'
                    }`}
                  >
                    <input
                      type="radio"
                      name="cand-choice"
                      checked={selectedCandidate === cand}
                      onChange={() => setSelectedCandidate(cand)}
                      className="mr-2 accent-primary"
                    />
                    {cand}
                  </label>
                ))}
              </div>
              <button
                type="button"
                disabled={!selectedCandidate}
                onClick={handleCheck}
                className="w-full py-2 rounded-lg bg-primary text-on-primary font-semibold disabled:opacity-50"
              >
                Verify Structure Assignment
              </button>

              {verifyResult && (
                <div
                  className={`p-3 rounded-lg border ${
                    verifyResult.isCorrect
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  <div className="font-bold">
                    {verifyResult.isCorrect ? 'Correct Identification!' : `Incorrect — Target: ${verifyResult.correctStructure}`}
                  </div>
                  <p className="mt-1 opacity-90">{verifyResult.diagnosticRationale}</p>
                </div>
              )}
            </div>

            <div className="bg-surface-container-lowest border border-surface-container-low rounded-xl p-4 space-y-3">
              <h4 className="text-sm font-bold text-on-surface flex items-center gap-1.5">
                <Calculator className="w-4 h-4 text-primary" /> Quick DBE / Nitrogen-Rule Utility
              </h4>
              <div className="grid grid-cols-5 gap-1.5 font-mono">
                {[
                  { label: 'C', val: carbon, set: setCarbon },
                  { label: 'H', val: hydrogen, set: setHydrogen },
                  { label: 'N', val: nitrogen, set: setNitrogen },
                  { label: 'O', val: oxygen, set: setOxygen },
                  { label: 'X', val: halogen, set: setHalogen },
                ].map((f) => (
                  <div key={f.label}>
                    <label className="block text-[10px] text-outline">{f.label}</label>
                    <input
                      type="number"
                      min={f.label === 'C' ? 1 : 0}
                      max={60}
                      value={f.val}
                      onChange={(e) => f.set(Number(e.target.value))}
                      className="w-full px-1.5 py-1 rounded bg-surface-container-low border border-surface-container text-center"
                    />
                  </div>
                ))}
              </div>
              {dbeResult && (
                <div className="p-2.5 rounded-lg bg-surface-container-low border border-surface-container space-y-1">
                  <div className="font-mono font-bold text-primary">
                    {dbeResult.formula} • DBE = {dbeResult.dbe} • Mass = {dbeResult.nominalMass} Da
                  </div>
                  <div className="text-on-surface-variant">{dbeResult.structuralHints[0]}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
