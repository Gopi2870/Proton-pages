import React, { useEffect, useState } from 'react';
import { GitCommitHorizontal, AlertTriangle, CheckCircle2, Zap } from 'lucide-react';
import { latimerFrostService } from '../../../services/latimerFrostService';
import {
  FrostDiagramResult,
  LatimerSeriesSummary,
  PairwisePotentialResult,
} from '../../../types/latimerFrost';

export const LatimerFrostWorkstation: React.FC = () => {
  const [seriesList, setSeriesList] = useState<LatimerSeriesSummary[]>([]);
  const [seriesId, setSeriesId] = useState('latimer-mn-acid');
  const [diagram, setDiagram] = useState<FrostDiagramResult | null>(null);
  const [oxState, setOxState] = useState<number>(7);
  const [redState, setRedState] = useState<number>(2);
  const [pairwise, setPairwise] = useState<PairwisePotentialResult | null>(null);

  useEffect(() => {
    latimerFrostService.listSeries().then((rows) => {
      if (rows.length > 0) setSeriesList(rows);
    });
  }, []);

  useEffect(() => {
    let mounted = true;
    latimerFrostService.getFrostDiagram(seriesId).then((res) => {
      if (!mounted) return;
      setDiagram(res);
      const states = res.points.map((p) => p.oxidationState);
      if (states.length >= 2) {
        setOxState(states[states.length - 1]);
        setRedState(states[0]);
      }
    });
    return () => {
      mounted = false;
    };
  }, [seriesId]);

  useEffect(() => {
    if (oxState <= redState) {
      setPairwise(null);
      return;
    }
    let mounted = true;
    latimerFrostService.computePairwise(seriesId, oxState, redState).then((res) => {
      if (mounted) setPairwise(res);
    });
    return () => {
      mounted = false;
    };
  }, [seriesId, oxState, redState]);

  const renderFrostSvg = (diag: FrostDiagramResult) => {
    const pts = diag.points;
    if (pts.length < 2) return null;
    const minN = Math.min(...pts.map((p) => p.oxidationState));
    const maxN = Math.max(...pts.map((p) => p.oxidationState));
    const minNe = Math.min(0, ...pts.map((p) => p.voltEquivalentNe0)) - 0.5;
    const maxNe = Math.max(0, ...pts.map((p) => p.voltEquivalentNe0)) + 0.8;

    const sx = (n: number) => 42 + ((n - minN) / Math.max(1, maxN - minN)) * 280;
    const sy = (ne: number) => 170 - ((ne - minNe) / Math.max(0.5, maxNe - minNe)) * 145;
    const poly = pts.map((p) => `${sx(p.oxidationState).toFixed(1)},${sy(p.voltEquivalentNe0).toFixed(1)}`).join(' ');

    return (
      <svg viewBox="0 0 350 195" className="w-full h-56 bg-surface-container-lowest rounded-xl border border-outline-variant/40">
        <line x1="42" y1={sy(0)} x2="328" y2={sy(0)} stroke="currentColor" strokeOpacity="0.25" strokeDasharray="3 3" />
        <line x1="42" y1="20" x2="42" y2="175" stroke="currentColor" strokeOpacity="0.25" />
        <polyline fill="none" stroke="rgb(99, 102, 241)" strokeWidth="2.4" points={poly} />
        {pts.map((p) => {
          const cx = sx(p.oxidationState);
          const cy = sy(p.voltEquivalentNe0);
          return (
            <g key={p.formula}>
              <circle
                cx={cx}
                cy={cy}
                r={p.disproportionates ? 6 : 4.5}
                fill={p.disproportionates ? 'rgb(244, 63, 94)' : p.colorHex}
                stroke="white"
                strokeWidth="1.2"
              />
              <text x={cx + 5} y={cy - 6} fontSize="9.5" fill="currentColor">
                {p.formula} ({p.oxidationState >= 0 ? `+${p.oxidationState}` : p.oxidationState})
              </text>
            </g>
          );
        })}
        <text x="115" y="188" fontSize="10" fill="currentColor" opacity="0.7">
          Oxidation State (N) vs. N·E° (Volt-Equiv)
        </text>
      </svg>
    );
  };

  return (
    <div className="bg-surface-container-low rounded-2xl border border-outline-variant/50 p-6 shadow-xs space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant/50 pb-4">
        <div>
          <h2 className="text-title-lg font-title-lg text-on-surface flex items-center gap-2">
            <GitCommitHorizontal className="w-5 h-5 text-primary" />
            Inorganic Latimer Chains &amp; Frost Oxidation-State Diagrams
          </h2>
          <p className="text-body-sm text-on-surface-variant">
            Computes Frost volt-equivalents (N·E°), thermodynamic sinks, disproportionation peaks, and non-adjacent reduction potentials.
          </p>
        </div>

        <select
          value={seriesId}
          onChange={(e) => setSeriesId(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-surface-container border border-outline-variant/60 text-body-sm"
        >
          {seriesList.map((s) => (
            <option key={s.id} value={s.id}>
              {s.elementName} ({s.elementSymbol}) — pH {s.phValue} ({s.phRegime})
            </option>
          ))}
        </select>
      </div>

      {diagram && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-4 bg-surface-container rounded-xl p-4 border border-outline-variant/50">
            <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/40 flex items-center gap-2.5 text-body-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>
                Thermodynamic Sink: <strong className="font-mono text-primary">{diagram.thermodynamicSinkFormula}</strong> (N = {diagram.thermodynamicSinkState})
              </span>
            </div>

            <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/40 flex items-start gap-2.5 text-body-xs">
              <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <div>
                <div className="font-medium text-on-surface">Disproportionation-Prone Peaks</div>
                <div className="font-mono text-rose-600 dark:text-rose-400">
                  {diagram.disproportionationProne.length > 0
                    ? diagram.disproportionationProne.join(', ')
                    : 'None in this pH regime'}
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-outline-variant/40">
              <div className="text-label-sm font-medium text-on-surface flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-primary" /> Non-Adjacent Couple Calculator
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="text-body-xs">
                  Oxidized State
                  <select
                    value={oxState}
                    onChange={(e) => setOxState(Number(e.target.value))}
                    className="mt-1 w-full px-2 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant/60"
                  >
                    {diagram.points.map((p) => (
                      <option key={p.oxidationState} value={p.oxidationState}>
                        {p.formula} ({p.oxidationState})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-body-xs">
                  Reduced State
                  <select
                    value={redState}
                    onChange={(e) => setRedState(Number(e.target.value))}
                    className="mt-1 w-full px-2 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant/60"
                  >
                    {diagram.points.map((p) => (
                      <option key={p.oxidationState} value={p.oxidationState}>
                        {p.formula} ({p.oxidationState})
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              {pairwise && (
                <div className="p-2.5 rounded-lg bg-primary/10 border border-primary/25 font-mono text-body-xs">
                  {pairwise.oxidizedFormula} {'->'} {pairwise.reducedFormula} ({pairwise.electronsN} e-): E° ={' '}
                  {pairwise.e0Volts >= 0 ? `+${pairwise.e0Volts}` : pairwise.e0Volts} V
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            {renderFrostSvg(diagram)}
            <div className="overflow-x-auto rounded-xl border border-outline-variant/50 bg-surface-container">
              <table className="w-full text-left border-collapse text-body-xs">
                <thead>
                  <tr className="border-b border-outline-variant/50 bg-surface-container-high text-on-surface-variant">
                    <th className="py-2 px-3">Species</th>
                    <th className="py-2 px-3">Ox. State (N)</th>
                    <th className="py-2 px-3">Volt-Equiv (N·E°)</th>
                    <th className="py-2 px-3">Disproportionates?</th>
                    <th className="py-2 px-3">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {diagram.points.map((pt) => (
                    <tr key={pt.formula} className="border-b border-outline-variant/30">
                      <td className="py-2 px-3 font-mono font-semibold text-primary">{pt.formula}</td>
                      <td className="py-2 px-3 font-mono">{pt.oxidationState}</td>
                      <td className="py-2 px-3 font-mono">{pt.voltEquivalentNe0.toFixed(3)} V</td>
                      <td className="py-2 px-3">
                        {pt.disproportionates ? (
                          <span className="text-rose-600 dark:text-rose-400 font-semibold">Yes (Unstable Peak)</span>
                        ) : (
                          'No'
                        )}
                      </td>
                      <td className="py-2 px-3 text-on-surface-variant">{pt.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
