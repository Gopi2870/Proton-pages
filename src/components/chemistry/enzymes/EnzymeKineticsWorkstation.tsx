import React, { useEffect, useState } from 'react';
import { Dna, Activity, LineChart } from 'lucide-react';
import { enzymeKineticsService } from '../../../services/enzymeKineticsService';
import {
  EnzymeKineticsResult,
  EnzymePresetSpec,
  InhibitorMode,
} from '../../../types/enzymeKinetics';

export const EnzymeKineticsWorkstation: React.FC = () => {
  const [presets, setPresets] = useState<EnzymePresetSpec[]>([]);
  const [enzymeId, setEnzymeId] = useState('enz-chymotrypsin');
  const [enzymeConcNm, setEnzymeConcNm] = useState(250);
  const [maxSubstrateMm, setMaxSubstrateMm] = useState(0.5);
  const [inhibitorMode, setInhibitorMode] = useState<InhibitorMode>('competitive');
  const [inhibitorConcMm, setInhibitorConcMm] = useState(0.05);
  const [result, setResult] = useState<EnzymeKineticsResult | null>(null);

  useEffect(() => {
    enzymeKineticsService.listPresets().then((rows) => {
      if (rows.length > 0) setPresets(rows);
    });
  }, []);

  useEffect(() => {
    let mounted = true;
    enzymeKineticsService
      .simulate({
        enzymeId,
        enzymeConcNm,
        maxSubstrateMm,
        inhibitorMode,
        inhibitorConcMm,
        kIcMm: 0.05,
        kIuMm: 0.08,
      })
      .then((res) => {
        if (mounted) setResult(res);
      });
    return () => {
      mounted = false;
    };
  }, [enzymeId, enzymeConcNm, maxSubstrateMm, inhibitorMode, inhibitorConcMm]);

  const handleSelectEnzyme = (id: string) => {
    setEnzymeId(id);
    const p = presets.find((item) => item.id === id);
    if (p) {
      setEnzymeConcNm(p.defaultEnzymeNm);
      setMaxSubstrateMm(Math.max(0.5, Number((p.kmMm * 5).toFixed(2))));
    }
  };

  const renderSaturationSvg = (res: EnzymeKineticsResult) => {
    const pts = res.saturationCurve;
    if (pts.length < 2) return null;
    const maxS = Math.max(...pts.map((p) => p.substrateMm), 0.1);
    const maxV = Math.max(...pts.map((p) => p.uninhibitedUmS), 1e-6) * 1.1;
    const basePoly = pts
      .map((p) => `${(40 + (p.substrateMm / maxS) * 285).toFixed(1)},${(140 - (p.uninhibitedUmS / maxV) * 120).toFixed(1)}`)
      .join(' ');
    const inhPoly = pts
      .map((p) => `${(40 + (p.substrateMm / maxS) * 285).toFixed(1)},${(140 - (p.velocityUmS / maxV) * 120).toFixed(1)}`)
      .join(' ');
    return (
      <svg viewBox="0 0 340 165" className="w-full h-44 bg-surface-container-lowest rounded-xl border border-outline-variant/40">
        <line x1="40" y1="15" x2="40" y2="140" stroke="currentColor" strokeOpacity="0.25" />
        <line x1="40" y1="140" x2="328" y2="140" stroke="currentColor" strokeOpacity="0.25" />
        <polyline fill="none" stroke="currentColor" strokeOpacity="0.4" strokeDasharray="4 4" strokeWidth="1.8" points={basePoly} />
        <polyline fill="none" stroke="rgb(14, 165, 233)" strokeWidth="2.5" points={inhPoly} />
        <text x="125" y="156" fontSize="10" fill="currentColor" opacity="0.7">
          [S] ({res.enzyme.substrateName}, mM)
        </text>
      </svg>
    );
  };

  const renderProgressSvg = (res: EnzymeKineticsResult) => {
    const pts = res.progressCurve;
    if (pts.length < 2) return null;
    const maxT = Math.max(...pts.map((p) => p.timeS), 1);
    const maxC = Math.max(pts[0].substrateMm, 0.1);
    const subPoly = pts
      .map((p) => `${(40 + (p.timeS / maxT) * 285).toFixed(1)},${(140 - (p.substrateMm / maxC) * 120).toFixed(1)}`)
      .join(' ');
    const prodPoly = pts
      .map((p) => `${(40 + (p.timeS / maxT) * 285).toFixed(1)},${(140 - (p.productMm / maxC) * 120).toFixed(1)}`)
      .join(' ');
    return (
      <svg viewBox="0 0 340 165" className="w-full h-44 bg-surface-container-lowest rounded-xl border border-outline-variant/40">
        <line x1="40" y1="15" x2="40" y2="140" stroke="currentColor" strokeOpacity="0.25" />
        <line x1="40" y1="140" x2="328" y2="140" stroke="currentColor" strokeOpacity="0.25" />
        <polyline fill="none" stroke="rgb(245, 158, 11)" strokeWidth="2.2" points={subPoly} />
        <polyline fill="none" stroke="rgb(16, 185, 129)" strokeWidth="2.4" points={prodPoly} />
        <text x="115" y="156" fontSize="10" fill="currentColor" opacity="0.7">
          Time (s) — [S] amber vs [P] green
        </text>
      </svg>
    );
  };

  return (
    <div className="bg-surface-container-low rounded-2xl border border-outline-variant/50 p-6 shadow-xs space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant/50 pb-4">
        <div>
          <h2 className="text-title-lg font-title-lg text-on-surface flex items-center gap-2">
            <Dna className="w-5 h-5 text-primary" />
            Enzyme Catalysis, Inhibition & Allosteric Cooperativity Lab
          </h2>
          <p className="text-body-sm text-on-surface-variant">
            Michaelis-Menten, Hill MWC sigmoidal kinetics, Haldane substrate inhibition, and RK4 substrate depletion trajectories.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['none', 'competitive', 'uncompetitive', 'noncompetitive'] as InhibitorMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setInhibitorMode(mode)}
              className={`px-3 py-1.5 rounded-xl text-label-sm capitalize transition-colors ${
                inhibitorMode === mode
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4 bg-surface-container rounded-xl p-4 border border-outline-variant/50">
          <label className="block space-y-1">
            <span className="text-label-sm text-on-surface-variant">Enzyme Benchmark System</span>
            <select
              value={enzymeId}
              onChange={(e) => handleSelectEnzyme(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/60 text-body-xs"
            >
              {presets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>

          <div>
            <div className="flex justify-between text-body-xs mb-1">
              <span>[I] Inhibitor Concentration</span>
              <span className="font-mono text-primary">{inhibitorConcMm.toFixed(3)} mM</span>
            </div>
            <input
              type="range"
              min={0}
              max={0.4}
              step={0.01}
              value={inhibitorConcMm}
              onChange={(e) => setInhibitorConcMm(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div>
            <div className="flex justify-between text-body-xs mb-1">
              <span>Max [S] Sweep Range</span>
              <span className="font-mono">{maxSubstrateMm.toFixed(2)} mM</span>
            </div>
            <input
              type="range"
              min={0.2}
              max={80}
              step={0.2}
              value={maxSubstrateMm}
              onChange={(e) => setMaxSubstrateMm(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          {result && (
            <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/40 space-y-1 text-body-xs">
              <div className="font-mono text-primary">{result.enzyme.ecNumber}</div>
              <div className="font-medium text-on-surface">{result.enzyme.reaction}</div>
              <div className="text-on-surface-variant">
                Hill nH = {result.enzyme.hillN} {result.enzyme.ksiMm ? `| Ksi = ${result.enzyme.ksiMm} mM` : ''}
              </div>
              <p className="text-on-surface-variant pt-1">{result.enzyme.notes}</p>
            </div>
          )}
        </div>

        {result && (
          <div className="lg:col-span-2 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Apparent Vmax</div>
                <div className="text-title-md font-mono text-primary">{result.vmaxApparentUmS.toFixed(3)} μM/s</div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Apparent Km</div>
                <div className="text-title-md font-mono">{result.kmApparentMm.toFixed(3)} mM</div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">kcat / Km</div>
                <div className="text-body-sm font-mono">{result.catalyticEfficiencyMInvS.toExponential(2)} M⁻¹s⁻¹</div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">LB y-Intercept</div>
                <div className="text-title-md font-mono">{result.lineweaverYIntercept.toFixed(2)}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <h3 className="text-label-sm text-on-surface-variant flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-sky-500" /> v vs. [S] (Dashed = Uninhibited)
                </h3>
                {renderSaturationSvg(result)}
              </div>
              <div className="space-y-1.5">
                <h3 className="text-label-sm text-on-surface-variant flex items-center gap-1.5">
                  <LineChart className="w-4 h-4 text-emerald-500" /> RK4 Progress Curve ([S] & [P] vs. t)
                </h3>
                {renderProgressSvg(result)}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
