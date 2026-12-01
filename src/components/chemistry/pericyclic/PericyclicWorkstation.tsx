import React, { useEffect, useState } from 'react';
import { Orbit, Sun, Flame, CheckCircle2, XCircle } from 'lucide-react';
import { pericyclicService } from '../../../services/pericyclicService';
import {
  ActivationMode,
  CycloadditionResult,
  ElectrocyclizationResult,
  PericyclicPreset,
  SigmatropicResult,
} from '../../../types/pericyclic';

export const PericyclicWorkstation: React.FC = () => {
  const [modeTab, setModeTab] = useState<'electrocyclization' | 'cycloaddition' | 'sigmatropic'>('electrocyclization');
  const [activationMode, setActivationMode] = useState<ActivationMode>('thermal');
  const [presets, setPresets] = useState<PericyclicPreset[]>([]);

  // Electrocyclization state
  const [piElectrons, setPiElectrons] = useState(4);
  const [substituentConfig, setSubstituentConfig] = useState('E,E');
  const [elResult, setElResult] = useState<ElectrocyclizationResult | null>(null);

  // Cycloaddition state
  const [compA, setCompA] = useState(4);
  const [compB, setCompB] = useState(2);
  const [geoA, setGeoA] = useState('suprafacial');
  const [geoB, setGeoB] = useState('suprafacial');
  const [cycResult, setCycResult] = useState<CycloadditionResult | null>(null);

  // Sigmatropic state
  const [orderI, setOrderI] = useState(3);
  const [orderJ, setOrderJ] = useState(3);
  const [isHShift, setIsHShift] = useState(false);
  const [sigResult, setSigResult] = useState<SigmatropicResult | null>(null);

  useEffect(() => {
    pericyclicService.listPresets().then(setPresets);
  }, []);

  useEffect(() => {
    let mounted = true;
    pericyclicService.analyzeElectrocyclization(piElectrons, activationMode, substituentConfig).then((res) => {
      if (mounted) setElResult(res);
    });
    return () => {
      mounted = false;
    };
  }, [piElectrons, activationMode, substituentConfig]);

  useEffect(() => {
    let mounted = true;
    pericyclicService.analyzeCycloaddition(compA, compB, activationMode, geoA, geoB).then((res) => {
      if (mounted) setCycResult(res);
    });
    return () => {
      mounted = false;
    };
  }, [compA, compB, activationMode, geoA, geoB]);

  useEffect(() => {
    if ((orderI + orderJ) % 2 !== 0) return;
    let mounted = true;
    pericyclicService.analyzeSigmatropic(orderI, orderJ, activationMode, isHShift).then((res) => {
      if (mounted) setSigResult(res);
    });
    return () => {
      mounted = false;
    };
  }, [orderI, orderJ, activationMode, isHShift]);

  const applyPreset = (p: PericyclicPreset) => {
    setActivationMode(p.activationMode);
    if (p.reactionClass === 'electrocyclization') {
      setModeTab('electrocyclization');
      setPiElectrons(p.piElectrons);
    } else if (p.reactionClass === 'cycloaddition') {
      setModeTab('cycloaddition');
      setCompA(p.componentAElectrons);
      setCompB(p.componentBElectrons);
    } else {
      setModeTab('sigmatropic');
      setOrderI(p.componentAElectrons);
      setOrderJ(p.componentBElectrons);
      setIsHShift(p.componentAElectrons === 1);
    }
  };

  const renderOrbitalPhaseSvg = (res: ElectrocyclizationResult) => {
    const lobes = res.orbitalLobes;
    if (lobes.length === 0) return null;
    const width = Math.max(460, lobes.length * 72);
    const height = 170;
    const spacing = width / (lobes.length + 1);

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 rounded-xl bg-slate-950 border border-slate-800">
        <line x1={spacing} x2={spacing * lobes.length} y1={85} y2={85} stroke="#475569" strokeWidth={2} />
        {lobes.map((lobe, idx) => {
          const x = spacing * (idx + 1);
          const rSize = Math.max(12, Math.abs(lobe.homoCoefficient) * 38);
          const topPositive = lobe.homoPhase > 0;
          return (
            <g key={lobe.atomIndex}>
              <ellipse cx={x} cy={85 - rSize * 0.72} rx={rSize * 0.52} ry={rSize * 0.72} fill={topPositive ? '#0ea5e9' : '#f43f5e'} opacity={0.9} />
              <ellipse cx={x} cy={85 + rSize * 0.72} rx={rSize * 0.52} ry={rSize * 0.72} fill={topPositive ? '#f43f5e' : '#0ea5e9'} opacity={0.9} />
              <circle cx={x} cy={85} r={3} fill="#f8fafc" />
              <text x={x} y={158} textAnchor="middle" fill="#cbd5e1" fontSize="11">
                C{lobe.atomIndex} ({lobe.homoCoefficient >= 0 ? '+' : ''}{lobe.homoCoefficient.toFixed(2)})
              </text>
            </g>
          );
        })}
      </svg>
    );
  };

  return (
    <div className="space-y-4">
      <div className="bg-surface-container-lowest border border-surface-container-low rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-on-surface flex items-center gap-2">
            <Orbit className="w-5 h-5 text-primary" />
            Woodward-Hoffmann Pericyclic &amp; Frontier MO Analyzer
          </h2>
          <p className="text-xs text-on-surface-variant">
            Inspect Hückel frontier molecular orbital phases and orbital symmetry conservation across electrocyclizations, cycloadditions, and sigmatropic shifts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex bg-surface-container-low p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setActivationMode('thermal')}
              className={`px-3 py-1 rounded-md font-semibold flex items-center gap-1 ${
                activationMode === 'thermal' ? 'bg-amber-500 text-slate-950' : 'text-on-surface-variant'
              }`}
            >
              <Flame className="w-3.5 h-3.5" /> Thermal (Delta)
            </button>
            <button
              type="button"
              onClick={() => setActivationMode('photochemical')}
              className={`px-3 py-1 rounded-md font-semibold flex items-center gap-1 ${
                activationMode === 'photochemical' ? 'bg-indigo-500 text-white' : 'text-on-surface-variant'
              }`}
            >
              <Sun className="w-3.5 h-3.5" /> Photochemical (hv)
            </button>
          </div>

          <div className="flex bg-surface-container-low p-1 rounded-lg">
            {(['electrocyclization', 'cycloaddition', 'sigmatropic'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setModeTab(t)}
                className={`px-3 py-1 rounded-md capitalize font-semibold ${
                  modeTab === t ? 'bg-primary text-on-primary' : 'text-on-surface-variant'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {presets.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-surface-container-lowest border border-surface-container-high hover:bg-surface-container text-on-surface"
            >
              {p.title}
            </button>
          ))}
        </div>
      )}

      {modeTab === 'electrocyclization' && elResult && (
        <div className="bg-surface-container-lowest border border-surface-container-low rounded-xl p-5 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <label className="font-semibold text-outline">Pi Electrons:</label>
              {[2, 4, 6, 8].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPiElectrons(n)}
                  className={`px-3 py-1 rounded-lg font-mono font-bold border ${
                    piElectrons === n ? 'bg-primary text-on-primary border-primary' : 'bg-surface-container-low border-surface-container'
                  }`}
                >
                  {n}pi
                </button>
              ))}
              <select
                value={substituentConfig}
                onChange={(e) => setSubstituentConfig(e.target.value)}
                className="px-2.5 py-1 rounded-lg bg-surface-container-low border border-surface-container font-mono"
              >
                <option value="E,E">(E,E)-Polyene Termini</option>
                <option value="E,Z">(E,Z)-Polyene Termini</option>
              </select>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-500 font-bold">
              {elResult.allowedRotationMode}
            </span>
          </div>

          {renderOrbitalPhaseSvg(elResult)}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-lg bg-surface-container-low">
              <div className="text-outline">Frontier Orbital</div>
              <div className="font-bold">{elResult.frontierOrbitalUsed}</div>
            </div>
            <div className="p-3 rounded-lg bg-surface-container-low">
              <div className="text-outline">Terminal Lobe Phase</div>
              <div className="font-bold">{elResult.terminalPhaseRelationship}</div>
            </div>
            <div className="p-3 rounded-lg bg-surface-container-low">
              <div className="text-outline">Ring Product Stereochemistry</div>
              <div className="font-bold">{elResult.predictedRingStereochemistry}</div>
            </div>
          </div>

          <p className="p-3 rounded-lg bg-surface-container-low border border-surface-container">{elResult.explanation}</p>
        </div>
      )}

      {modeTab === 'cycloaddition' && cycResult && (
        <div className="bg-surface-container-lowest border border-surface-container-low rounded-xl p-5 space-y-4 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-outline mb-1">Component A (pi e-)</label>
              <select value={compA} onChange={(e) => setCompA(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container font-mono">
                {[2, 4, 6, 8].map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-outline mb-1">Component B (pi e-)</label>
              <select value={compB} onChange={(e) => setCompB(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container font-mono">
                {[2, 4, 6].map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-outline mb-1">Component A Geometry</label>
              <select value={geoA} onChange={(e) => setGeoA(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container">
                <option value="suprafacial">Suprafacial (s)</option>
                <option value="antarafacial">Antarafacial (a)</option>
              </select>
            </div>
            <div>
              <label className="block text-outline mb-1">Component B Geometry</label>
              <select value={geoB} onChange={(e) => setGeoB(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container">
                <option value="suprafacial">Suprafacial (s)</option>
                <option value="antarafacial">Antarafacial (a)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-surface-container-low border border-surface-container">
            <div>
              <div className="font-mono text-base font-bold text-on-surface">
                {cycResult.notation} ({cycResult.totalElectrons} electrons — {cycResult.electronSystemClass})
              </div>
              <p className="text-on-surface-variant mt-1">{cycResult.endoRuleNote}</p>
            </div>
            <span className={`px-3 py-1.5 rounded-full font-bold flex items-center gap-1.5 ${
              cycResult.isSymmetryAllowed ? 'bg-emerald-500/15 text-emerald-500' : 'bg-rose-500/15 text-rose-500'
            }`}>
              {cycResult.isSymmetryAllowed ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              {cycResult.isSymmetryAllowed ? 'Symmetry Allowed' : 'Symmetry Forbidden'}
            </span>
          </div>
          <p className="text-on-surface-variant">{cycResult.explanation}</p>
        </div>
      )}

      {modeTab === 'sigmatropic' && sigResult && (
        <div className="bg-surface-container-lowest border border-surface-container-low rounded-xl p-5 space-y-4 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <select value={orderI} onChange={(e) => setOrderI(Number(e.target.value))} className="px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container font-mono">
              {[1, 2, 3, 5].map((v) => <option key={v} value={v}>i = {v}</option>)}
            </select>
            <select value={orderJ} onChange={(e) => setOrderJ(Number(e.target.value))} className="px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container font-mono">
              {[3, 5, 7].map((v) => <option key={v} value={v}>j = {v}</option>)}
            </select>
            <label className="flex items-center gap-2 font-semibold">
              <input type="checkbox" checked={isHShift} onChange={(e) => setIsHShift(e.target.checked)} className="accent-primary" />
              Hydrogen 1s Migration
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3 rounded-lg bg-surface-container-low">
              <div className="text-outline">Predicted Migration Pathway</div>
              <div className="font-bold text-sm">{sigResult.allowedPathway}</div>
            </div>
            <div className="p-3 rounded-lg bg-surface-container-low">
              <div className="text-outline">Migrating Center Stereochemistry</div>
              <div className="font-bold text-sm">{sigResult.migratingGroupStereochemistry}</div>
            </div>
          </div>

          <p className="p-3 rounded-lg bg-surface-container-low border border-surface-container">{sigResult.explanation}</p>
        </div>
      )}
    </div>
  );
};
