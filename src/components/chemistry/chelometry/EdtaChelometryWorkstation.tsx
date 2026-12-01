import React, { useEffect, useState } from 'react';
import { FlaskConical, CheckCircle2, AlertTriangle, Droplets } from 'lucide-react';
import { edtaChelometryService } from '../../../services/edtaChelometryService';
import { EdtaTitrationResult, MetalEdtaSpec } from '../../../types/edtaChelometry';

export const EdtaChelometryWorkstation: React.FC = () => {
  const [metals, setMetals] = useState<MetalEdtaSpec[]>([]);
  const [metalId, setMetalId] = useState('edta-ca2');
  const [ph, setPh] = useState(10.0);
  const [metalConcM, setMetalConcM] = useState(0.01);
  const [edtaTitrantM, setEdtaTitrantM] = useState(0.01);
  const [result, setResult] = useState<EdtaTitrationResult | null>(null);

  useEffect(() => {
    edtaChelometryService.listMetals().then((rows) => {
      if (rows.length > 0) setMetals(rows);
    });
  }, []);

  useEffect(() => {
    let mounted = true;
    edtaChelometryService
      .simulate({
        metalId,
        ph,
        metalConcM,
        analyteVolumeMl: 50,
        edtaTitrantM,
      })
      .then((res) => {
        if (mounted) setResult(res);
      });
    return () => {
      mounted = false;
    };
  }, [metalId, ph, metalConcM, edtaTitrantM]);

  const handleSelectMetal = (id: string) => {
    setMetalId(id);
    const found = metals.find((m) => m.id === id);
    if (found) setPh(found.recommendedPh);
  };

  const renderPmSvg = (res: EdtaTitrationResult) => {
    const pts = res.titrationCurve;
    if (pts.length < 2) return null;
    const maxVol = Math.max(...pts.map((p) => p.volumeEdtaMl), 10);
    const maxPm = Math.max(12, ...pts.map((p) => p.pmValue)) * 1.05;
    const poly = pts
      .map((p) => {
        const x = 40 + (p.volumeEdtaMl / maxVol) * 290;
        const y = 145 - (p.pmValue / maxPm) * 120;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
    const eqX = 40 + (res.equivalenceVolumeMl / maxVol) * 290;

    return (
      <svg viewBox="0 0 350 170" className="w-full h-48 bg-surface-container-lowest rounded-xl border border-outline-variant/40">
        <line x1="40" y1="20" x2="40" y2="145" stroke="currentColor" strokeOpacity="0.25" />
        <line x1="40" y1="145" x2="335" y2="145" stroke="currentColor" strokeOpacity="0.25" />
        <line x1={eqX} y1="20" x2={eqX} y2="145" stroke="rgb(16, 185, 129)" strokeDasharray="4 3" />
        <polyline fill="none" stroke="rgb(99, 102, 241)" strokeWidth="2.5" points={poly} />
        <text x="120" y="162" fontSize="10" fill="currentColor" opacity="0.7">
          EDTA Added (mL) | Ve = {res.equivalenceVolumeMl} mL
        </text>
      </svg>
    );
  };

  return (
    <div className="bg-surface-container-low rounded-2xl border border-outline-variant/50 p-6 shadow-xs space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant/50 pb-4">
        <div>
          <h2 className="text-title-lg font-title-lg text-on-surface flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-primary" />
            Complexometric EDTA Chelometry & Conditional Kf&apos; Lab
          </h2>
          <p className="text-body-sm text-on-surface-variant">
            Hexaprotic EDTA alpha_Y4-(pH) speciation, conditional formation constants Kf&apos;, minimum pH feasibility bounds, and pM curves.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4 bg-surface-container rounded-xl p-4 border border-outline-variant/50">
          <label className="block space-y-1">
            <span className="text-label-sm text-on-surface-variant">Analyte Metal Ion (50 mL sample)</span>
            <select
              value={metalId}
              onChange={(e) => handleSelectMetal(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/60 text-body-xs"
            >
              {metals.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.metalIon} ({m.name}) — log Kf {m.logKf.toFixed(1)}
                </option>
              ))}
            </select>
          </label>

          <div>
            <div className="flex justify-between text-body-xs mb-1">
              <span>Buffer pH</span>
              <span className="font-mono text-primary">pH {ph.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={1.0}
              max={13.0}
              step={0.5}
              value={ph}
              onChange={(e) => setPh(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div>
            <div className="flex justify-between text-body-xs mb-1">
              <span>[Mⁿ⁺] Analyte Concentration</span>
              <span className="font-mono">{metalConcM.toFixed(3)} M</span>
            </div>
            <input
              type="range"
              min={0.002}
              max={0.05}
              step={0.002}
              value={metalConcM}
              onChange={(e) => setMetalConcM(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div>
            <div className="flex justify-between text-body-xs mb-1">
              <span>[EDTA] Titrant Molarity</span>
              <span className="font-mono">{edtaTitrantM.toFixed(3)} M</span>
            </div>
            <input
              type="range"
              min={0.005}
              max={0.05}
              step={0.005}
              value={edtaTitrantM}
              onChange={(e) => setEdtaTitrantM(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          {result && (
            <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/40 space-y-1 text-body-xs">
              <div className="font-semibold text-on-surface">Indicator: {result.metal.indicator}</div>
              <div className="text-on-surface-variant">{result.metal.notes}</div>
              <div className="font-mono text-primary pt-1">
                Min pH for log Kf&apos; ≥ 6: pH {result.minimumPhEstimate}
              </div>
            </div>
          )}
        </div>

        {result && (
          <div className="lg:col-span-2 space-y-5">
            <div className="flex items-center gap-3 p-3.5 rounded-xl border border-outline-variant/40 bg-surface-container">
              {result.quantitativeEndpointFeasible ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
              )}
              <div className="text-body-xs">
                {result.quantitativeEndpointFeasible
                  ? `Sharp Endpoint Feasible at pH ${result.ph.toFixed(1)} (log Kf' = ${result.logKfConditional.toFixed(2)} >= 6.0)`
                  : `Shallow / Unfeasible Endpoint at pH ${result.ph.toFixed(1)}: raise buffer >= pH ${result.minimumPhEstimate}.`}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">α(Y⁴⁻) Fraction</div>
                <div className="text-body-sm font-mono text-primary">{result.alphaY4Fraction.toExponential(2)}</div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">log Kf&apos; (Cond.)</div>
                <div className="text-title-md font-mono">{result.logKfConditional.toFixed(2)}</div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Equivalence Vol</div>
                <div className="text-title-md font-mono text-emerald-600 dark:text-emerald-400">
                  {result.equivalenceVolumeMl.toFixed(1)} mL
                </div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">pM at Equivalence</div>
                <div className="text-title-md font-mono">{result.pmAtEquivalence.toFixed(2)}</div>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-label-sm text-on-surface-variant flex items-center gap-1.5">
                <Droplets className="w-4 h-4 text-indigo-500" /> pM = -log[Mⁿ⁺] vs. EDTA Titrant Volume
              </h3>
              {renderPmSvg(result)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
