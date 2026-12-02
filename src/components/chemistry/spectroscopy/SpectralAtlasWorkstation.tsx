import React, { useEffect, useState } from 'react';
import { ScanSearch, Radio, Sparkles } from 'lucide-react';
import { spectralAtlasService } from '../../../services/spectralAtlasService';
import {
  SpectralDiagnosisResult,
  SpectralMotifSpec,
} from '../../../types/spectralAtlas';

export const SpectralAtlasWorkstation: React.FC = () => {
  const [motifs, setMotifs] = useState<SpectralMotifSpec[]>([]);
  const [irCm1, setIrCm1] = useState<string>('1725');
  const [nmr1hPpm, setNmr1hPpm] = useState<string>('9.82');
  const [nmr13cPpm, setNmr13cPpm] = useState<string>('196');
  const [msIon, setMsIon] = useState<string>('29');
  const [diagnosis, setDiagnosis] = useState<SpectralDiagnosisResult | null>(null);

  useEffect(() => {
    spectralAtlasService.listMotifs().then(setMotifs);
  }, []);

  useEffect(() => {
    const parseOpt = (v: string) => {
      const n = Number(v.trim());
      return v.trim() !== '' && Number.isFinite(n) ? n : undefined;
    };
    const payload = {
      observedIrCm1: parseOpt(irCm1),
      observed1hPpm: parseOpt(nmr1hPpm),
      observed13cPpm: parseOpt(nmr13cPpm),
      observedMsIon: parseOpt(msIon),
    };
    if (
      payload.observedIrCm1 === undefined &&
      payload.observed1hPpm === undefined &&
      payload.observed13cPpm === undefined &&
      payload.observedMsIon === undefined
    ) {
      setDiagnosis(null);
      return;
    }
    let mounted = true;
    spectralAtlasService.diagnosePeaks(payload).then((res) => {
      if (mounted) setDiagnosis(res);
    });
    return () => {
      mounted = false;
    };
  }, [irCm1, nmr1hPpm, nmr13cPpm, msIon]);

  return (
    <div className="bg-surface-container-low rounded-2xl border border-outline-variant/50 p-6 shadow-xs space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant/50 pb-4">
        <div>
          <h2 className="text-title-lg font-title-lg text-on-surface flex items-center gap-2">
            <ScanSearch className="w-5 h-5 text-primary" />
            Multi-Technique NMR, FTIR, UV-Vis &amp; EI-MS Correlation Atlas
          </h2>
          <p className="text-body-sm text-on-surface-variant">
            Reverse-lookup structural motif solver across FTIR frequencies, 1H/13C chemical shifts, and EI-MS fragmentation ions.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4 bg-surface-container rounded-xl p-4 border border-outline-variant/50">
          <div className="text-label-md font-medium text-on-surface flex items-center gap-1.5">
            <Radio className="w-4 h-4 text-primary" /> Observed Experimental Signals
          </div>

          <div className="grid grid-cols-2 gap-3 text-body-xs">
            <label className="space-y-1">
              <span>FTIR Band (cm⁻¹)</span>
              <input
                type="number"
                value={irCm1}
                onChange={(e) => setIrCm1(e.target.value)}
                placeholder="e.g. 1725"
                className="w-full px-2.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/60 font-mono"
              />
            </label>
            <label className="space-y-1">
              <span>1H NMR Shift (ppm)</span>
              <input
                type="number"
                step="0.1"
                value={nmr1hPpm}
                onChange={(e) => setNmr1hPpm(e.target.value)}
                placeholder="e.g. 9.8"
                className="w-full px-2.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/60 font-mono"
              />
            </label>
            <label className="space-y-1">
              <span>13C NMR Shift (ppm)</span>
              <input
                type="number"
                step="1"
                value={nmr13cPpm}
                onChange={(e) => setNmr13cPpm(e.target.value)}
                placeholder="e.g. 196"
                className="w-full px-2.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/60 font-mono"
              />
            </label>
            <label className="space-y-1">
              <span>EI-MS Fragment (m/z)</span>
              <input
                type="number"
                value={msIon}
                onChange={(e) => setMsIon(e.target.value)}
                placeholder="e.g. 29"
                className="w-full px-2.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/60 font-mono"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            <button
              onClick={() => {
                setIrCm1('1725');
                setNmr1hPpm('9.82');
                setNmr13cPpm('196');
                setMsIon('29');
              }}
              className="px-2.5 py-1 rounded-lg bg-surface-container-low border border-outline-variant/50 text-body-xs"
            >
              Aldehyde (-CHO)
            </button>
            <button
              onClick={() => {
                setIrCm1('2242');
                setNmr1hPpm('2.4');
                setNmr13cPpm('118');
                setMsIon('41');
              }}
              className="px-2.5 py-1 rounded-lg bg-surface-container-low border border-outline-variant/50 text-body-xs"
            >
              Nitrile (-C#N)
            </button>
            <button
              onClick={() => {
                setIrCm1('1738');
                setNmr1hPpm('4.12');
                setNmr13cPpm('171');
                setMsIon('43');
              }}
              className="px-2.5 py-1 rounded-lg bg-surface-container-low border border-outline-variant/50 text-body-xs"
            >
              Ester (-COOR)
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          {diagnosis && diagnosis.matches.length > 0 && (
            <div className="space-y-3">
              <div className="text-label-sm text-on-surface-variant flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-primary" /> Ranked Functional Group Matches ({diagnosis.totalCandidates})
              </div>
              {diagnosis.matches.slice(0, 4).map((m) => (
                <div
                  key={m.motif.id}
                  className="p-4 rounded-xl bg-surface-container border border-outline-variant/50 space-y-1.5"
                >
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-title-sm font-semibold text-on-surface">
                      {m.motif.functionalGroup}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-primary/15 text-primary font-mono text-label-sm">
                      {m.confidenceScore}% match
                    </span>
                  </div>
                  <div className="text-body-xs font-mono text-emerald-600 dark:text-emerald-400">
                    Matched: {m.matchedSignals.join(' • ')}
                  </div>
                  <div className="text-body-xs text-on-surface-variant">{m.motif.diagnosticNotes}</div>
                </div>
              ))}
            </div>
          )}

          <div className="overflow-x-auto rounded-xl border border-outline-variant/50 bg-surface-container max-h-64 overflow-y-auto">
            <table className="w-full text-left border-collapse text-body-xs">
              <thead>
                <tr className="border-b border-outline-variant/50 bg-surface-container-high text-on-surface-variant">
                  <th className="py-2 px-3">Motif</th>
                  <th className="py-2 px-3">IR (cm⁻¹)</th>
                  <th className="py-2 px-3">1H (ppm)</th>
                  <th className="py-2 px-3">13C (ppm)</th>
                </tr>
              </thead>
              <tbody>
                {motifs.map((mt) => (
                  <tr key={mt.id} className="border-b border-outline-variant/30">
                    <td className="py-2 px-3 font-medium text-on-surface">{mt.functionalGroup}</td>
                    <td className="py-2 px-3 font-mono text-primary">
                      {mt.irMinCm1}–{mt.irMaxCm1}
                    </td>
                    <td className="py-2 px-3 font-mono">
                      {mt.nmr1hMinPpm}–{mt.nmr1hMaxPpm}
                    </td>
                    <td className="py-2 px-3 font-mono">
                      {mt.nmr13cMinPpm}–{mt.nmr13cMaxPpm}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
