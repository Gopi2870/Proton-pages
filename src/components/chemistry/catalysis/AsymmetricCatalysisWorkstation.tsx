import React, { useEffect, useState } from 'react';
import { Sparkles, Activity, FlaskConical } from 'lucide-react';
import { asymmetricCatalysisService } from '../../../services/asymmetricCatalysisService';
import {
  AsymmetricAnalysisResult,
  AsymmetricCatalystSpec,
} from '../../../types/asymmetricCatalysis';

export const AsymmetricCatalysisWorkstation: React.FC = () => {
  const [catalysts, setCatalysts] = useState<AsymmetricCatalystSpec[]>([]);
  const [catalystId, setCatalystId] = useState('cat-sharpless-det');
  const [temperatureK, setTemperatureK] = useState(253.15);
  const [catalystEePct, setCatalystEePct] = useState(60);
  const [result, setResult] = useState<AsymmetricAnalysisResult | null>(null);

  useEffect(() => {
    asymmetricCatalysisService.listCatalysts().then((rows) => {
      if (rows.length > 0) setCatalysts(rows);
    });
  }, []);

  useEffect(() => {
    let mounted = true;
    asymmetricCatalysisService
      .analyze({ catalystId, temperatureK, catalystEePct })
      .then((res) => {
        if (mounted) setResult(res);
      });
    return () => {
      mounted = false;
    };
  }, [catalystId, temperatureK, catalystEePct]);

  const handleSelectCatalyst = (id: string) => {
    setCatalystId(id);
    const c = catalysts.find((item) => item.id === id);
    if (c) setTemperatureK(c.defaultTempK);
  };

  const renderHplcSvg = (res: AsymmetricAnalysisResult) => {
    const pts = res.hplcChromatogram;
    if (pts.length < 2) return null;
    const minT = pts[0].timeMin;
    const maxT = pts[pts.length - 1].timeMin;
    const maxSig = Math.max(...pts.map((p) => p.uvSignalMau), 10) * 1.1;
    const poly = pts
      .map((p) => {
        const x = 35 + ((p.timeMin - minT) / Math.max(0.1, maxT - minT)) * 290;
        const y = 135 - (p.uvSignalMau / maxSig) * 115;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
    return (
      <svg viewBox="0 0 340 160" className="w-full h-44 bg-surface-container-lowest rounded-xl border border-outline-variant/40">
        <line x1="35" y1="15" x2="35" y2="135" stroke="currentColor" strokeOpacity="0.25" />
        <line x1="35" y1="135" x2="328" y2="135" stroke="currentColor" strokeOpacity="0.25" />
        <polyline fill="none" stroke="rgb(16, 185, 129)" strokeWidth="2.5" points={poly} />
        <text x="125" y="152" fontSize="10" fill="currentColor" opacity="0.7">
          Retention Time (min) | Rs = {res.hplcResolutionRs}
        </text>
      </svg>
    );
  };

  const renderNleSvg = (res: AsymmetricAnalysisResult) => {
    const pts = res.nleCurve;
    if (pts.length < 2) return null;
    const nlePoly = pts
      .map((p) => `${(35 + (p.catalystEePct / 100) * 285).toFixed(1)},${(135 - (p.productEePct / 100) * 115).toFixed(1)}`)
      .join(' ');
    const linPoly = pts
      .map((p) => `${(35 + (p.catalystEePct / 100) * 285).toFixed(1)},${(135 - (p.linearReferencePct / 100) * 115).toFixed(1)}`)
      .join(' ');
    return (
      <svg viewBox="0 0 340 160" className="w-full h-44 bg-surface-container-lowest rounded-xl border border-outline-variant/40">
        <line x1="35" y1="15" x2="35" y2="135" stroke="currentColor" strokeOpacity="0.25" />
        <line x1="35" y1="135" x2="325" y2="135" stroke="currentColor" strokeOpacity="0.25" />
        <polyline fill="none" stroke="currentColor" strokeOpacity="0.35" strokeDasharray="4 4" strokeWidth="1.5" points={linPoly} />
        <polyline fill="none" stroke="rgb(168, 85, 247)" strokeWidth="2.5" points={nlePoly} />
        <text x="115" y="152" fontSize="10" fill="currentColor" opacity="0.7">
          Catalyst %ee vs. Product %ee (Kagan NLE)
        </text>
      </svg>
    );
  };

  return (
    <div className="bg-surface-container-low rounded-2xl border border-outline-variant/50 p-6 shadow-xs space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant/50 pb-4">
        <div>
          <h2 className="text-title-lg font-title-lg text-on-surface flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Asymmetric Catalysis, Eyring ΔΔG‡ & Chiral HPLC Simulator
          </h2>
          <p className="text-body-sm text-on-surface-variant">
            Nobel-prize catalytic systems with Boltzmann enantiomeric ratios, Kagan ML2 non-linear amplification, and simulated chiral stationary-phase HPLC traces.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4 bg-surface-container rounded-xl p-4 border border-outline-variant/50">
          <label className="block space-y-1">
            <span className="text-label-sm text-on-surface-variant">Chiral Catalyst System</span>
            <select
              value={catalystId}
              onChange={(e) => handleSelectCatalyst(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/60 text-body-xs"
            >
              {catalysts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <div>
            <div className="flex justify-between text-body-xs mb-1">
              <span>Reaction Temperature</span>
              <span className="font-mono text-primary">
                {temperatureK.toFixed(1)} K ({(temperatureK - 273.15).toFixed(1)} °C)
              </span>
            </div>
            <input
              type="range"
              min={195}
              max={373}
              step={2}
              value={temperatureK}
              onChange={(e) => setTemperatureK(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div>
            <div className="flex justify-between text-body-xs mb-1">
              <span>Chiral Ligand Enantiopurity (%ee cat)</span>
              <span className="font-mono text-primary">{catalystEePct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={catalystEePct}
              onChange={(e) => setCatalystEePct(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          {result && (
            <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/40 space-y-1 text-body-xs">
              <div className="font-semibold text-on-surface">{result.catalyst.reactionType}</div>
              <div className="font-mono text-primary">{result.catalyst.catalystSystem}</div>
              <div className="text-on-surface-variant">
                {result.catalyst.substrate} {'->'} {result.catalyst.majorProduct}
              </div>
              <div className="text-on-surface-variant pt-1">Column: {result.catalyst.chiralColumn}</div>
            </div>
          )}
        </div>

        {result && (
          <div className="lg:col-span-2 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Product %ee</div>
                <div className="text-title-md font-mono text-primary">{result.enantiomericExcessPct}%</div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Major : Minor (%)</div>
                <div className="text-title-md font-mono">
                  {result.majorEnantiomerPct.toFixed(1)} : {result.minorEnantiomerPct.toFixed(1)}
                </div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">ΔΔG‡ (TS Gap)</div>
                <div className="text-title-md font-mono">{result.deltaDeltaGUsedKjMol} kJ/mol</div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Kagan NLE Mode</div>
                <div className="text-body-sm font-mono uppercase">{result.catalyst.nleBehavior}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <h3 className="text-label-sm text-on-surface-variant flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-emerald-500" /> Chiral HPLC Trace (254 nm UV)
                </h3>
                {renderHplcSvg(result)}
              </div>
              <div className="space-y-1.5">
                <h3 className="text-label-sm text-on-surface-variant flex items-center gap-1.5">
                  <FlaskConical className="w-4 h-4 text-purple-500" /> Kagan Non-Linear Effect Curve
                </h3>
                {renderNleSvg(result)}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
