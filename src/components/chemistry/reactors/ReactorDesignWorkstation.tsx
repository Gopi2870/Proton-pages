import React, { useEffect, useState } from 'react';
import { Factory, Flame, Gauge } from 'lucide-react';
import { reactorDesignService } from '../../../services/reactorDesignService';
import { ReactorDesignResult, ReactorPresetSpec } from '../../../types/reactorDesign';

export const ReactorDesignWorkstation: React.FC = () => {
  const [presets, setPresets] = useState<ReactorPresetSpec[]>([]);
  const [presetId, setPresetId] = useState('rx-etoac-saponification');
  const [temperatureK, setTemperatureK] = useState(318.15);
  const [ca0, setCa0] = useState(1.2);
  const [v0, setV0] = useState(0.25);
  const [targetX, setTargetX] = useState(0.85);
  const [nTanks, setNTanks] = useState(3);
  const [design, setDesign] = useState<ReactorDesignResult | null>(null);

  useEffect(() => {
    reactorDesignService.listPresets().then((rows) => {
      if (rows.length > 0) setPresets(rows);
    });
  }, []);

  useEffect(() => {
    let mounted = true;
    reactorDesignService
      .sizeReactors({
        presetId,
        temperatureK,
        ca0MolL: ca0,
        volumetricFlowLS: v0,
        targetConversion: targetX,
        cstrTanksInSeries: nTanks,
      })
      .then((res) => {
        if (mounted) setDesign(res);
      });
    return () => {
      mounted = false;
    };
  }, [presetId, temperatureK, ca0, v0, targetX, nTanks]);

  const handlePresetChange = (id: string) => {
    setPresetId(id);
    const p = presets.find((item) => item.id === id);
    if (p) {
      setTemperatureK(p.defaultTempK);
      setCa0(p.defaultCa0MolL);
      setV0(p.defaultV0LS);
    }
  };

  const renderLevenspielSvg = (res: ReactorDesignResult) => {
    const pts = res.levenspielCurve;
    if (pts.length < 2) return null;
    const maxX = Math.max(...pts.map((p) => p.conversionX), 0.1);
    const maxY = Math.max(...pts.map((p) => p.fa0OverRateL), 10) * 1.1;
    const polyPoints = pts
      .map((p) => {
        const px = 45 + (p.conversionX / maxX) * 280;
        const py = 145 - (p.fa0OverRateL / maxY) * 120;
        return `${px.toFixed(1)},${py.toFixed(1)}`;
      })
      .join(' ');
    const areaPoints = `45,145 ${polyPoints} 325,145`;
    const lastPt = pts[pts.length - 1];
    const cstrTopY = 145 - (lastPt.fa0OverRateL / maxY) * 120;

    return (
      <svg viewBox="0 0 350 175" className="w-full h-48 bg-surface-container-lowest rounded-xl border border-outline-variant/40">
        {/* CSTR Rectangle */}
        <rect
          x="45"
          y={cstrTopY}
          width="280"
          height={145 - cstrTopY}
          fill="rgba(244, 63, 94, 0.10)"
          stroke="rgba(244, 63, 94, 0.45)"
          strokeDasharray="4 3"
        />
        {/* PFR Shaded Integral Area */}
        <polygon points={areaPoints} fill="rgba(59, 130, 246, 0.22)" />
        <polyline fill="none" stroke="rgb(37, 99, 235)" strokeWidth="2.5" points={polyPoints} />
        <line x1="45" y1="20" x2="45" y2="145" stroke="currentColor" strokeOpacity="0.25" />
        <line x1="45" y1="145" x2="335" y2="145" stroke="currentColor" strokeOpacity="0.25" />
        <text x="155" y="164" fontSize="10" fill="currentColor" opacity="0.7">
          Conversion X (0 {'->'} {(targetX * 100).toFixed(0)}%)
        </text>
        <text x="12" y="105" fontSize="10" fill="currentColor" opacity="0.7" transform="rotate(-90 12 105)">
          FA0 / (-rA) [L]
        </text>
      </svg>
    );
  };

  return (
    <div className="bg-surface-container-low rounded-2xl border border-outline-variant/50 p-6 shadow-xs space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant/50 pb-4">
        <div>
          <h2 className="text-title-lg font-title-lg text-on-surface flex items-center gap-2">
            <Factory className="w-5 h-5 text-primary" />
            Chemical Reactor Engineering: CSTR vs. PFR Levenspiel Design
          </h2>
          <p className="text-body-sm text-on-surface-variant">
            Simpson PFR quadrature, N-stage CSTR tanks-in-series bisection solver, Damköhler scaling, and adiabatic temperature shift.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4 bg-surface-container rounded-xl p-4 border border-outline-variant/50">
          <label className="block space-y-1">
            <span className="text-label-sm text-on-surface-variant">Reaction Kinetic System</span>
            <select
              value={presetId}
              onChange={(e) => handlePresetChange(e.target.value)}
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
              <span>Target Conversion (X)</span>
              <span className="font-mono text-primary">{(targetX * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min={0.15}
              max={0.95}
              step={0.05}
              value={targetX}
              onChange={(e) => setTargetX(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div>
            <div className="flex justify-between text-body-xs mb-1">
              <span>Temperature (T)</span>
              <span className="font-mono">{temperatureK.toFixed(1)} K</span>
            </div>
            <input
              type="range"
              min={290}
              max={720}
              step={5}
              value={temperatureK}
              onChange={(e) => setTemperatureK(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div>
            <div className="flex justify-between text-body-xs mb-1">
              <span>Feed Flow Rate (v0)</span>
              <span className="font-mono">{v0.toFixed(2)} L/s</span>
            </div>
            <input
              type="range"
              min={0.05}
              max={5.0}
              step={0.05}
              value={v0}
              onChange={(e) => setV0(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div>
            <div className="flex justify-between text-body-xs mb-1">
              <span>CSTRs in Series (N)</span>
              <span className="font-mono text-primary">{nTanks} tanks</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={nTanks}
              onChange={(e) => setNTanks(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>
        </div>

        {design && (
          <div className="lg:col-span-2 space-y-5">
            <div className="p-3.5 rounded-xl bg-surface-container border border-outline-variant/40 flex flex-wrap justify-between items-center gap-2">
              <span className="font-mono text-body-sm text-primary">{design.equation}</span>
              <span className="text-body-xs text-on-surface-variant">
                Order n = {design.reactionOrder} | k(T) = {design.kRateConstant.toExponential(2)} | FA0 = {design.fa0MolS} mol/s
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Single CSTR Volume</div>
                <div className="text-title-md font-mono text-rose-600 dark:text-rose-400">
                  {design.cstrSingleVolumeL.toFixed(1)} L
                </div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">{nTanks}-Stage CSTR Total</div>
                <div className="text-title-md font-mono text-amber-600 dark:text-amber-400">
                  {design.cstrSeriesTotalVolumeL.toFixed(1)} L
                </div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Ideal PFR Volume</div>
                <div className="text-title-md font-mono text-primary">
                  {design.pfrVolumeL.toFixed(1)} L
                </div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" /> Adiabatic Tout
                </div>
                <div className="text-title-md font-mono">
                  {design.adiabaticOutletTempK.toFixed(1)} K
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-label-sm text-on-surface-variant">
                <span className="flex items-center gap-1.5">
                  <Gauge className="w-4 h-4 text-primary" /> Levenspiel Plot (Blue Area = V_PFR, Dashed Box = V_CSTR)
                </span>
                <span className="font-mono text-on-surface">
                  Ratio V_CSTR / V_PFR = {design.cstrToPfrVolumeRatio}x | Da = {design.damkohlerPfr}
                </span>
              </div>
              {renderLevenspielSvg(design)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
