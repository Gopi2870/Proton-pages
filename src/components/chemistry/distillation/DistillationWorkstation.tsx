import React, { useEffect, useState } from 'react';
import { Columns, Thermometer, Layers } from 'lucide-react';
import { distillationService } from '../../../services/distillationService';
import { BinaryColumnPreset, DistillationDesignResult } from '../../../types/distillation';

export const DistillationWorkstation: React.FC = () => {
  const [presets, setPresets] = useState<BinaryColumnPreset[]>([]);
  const [presetId, setPresetId] = useState('mix-benzene-toluene');
  const [pressureMmhg, setPressureMmhg] = useState(760);
  const [zFeed, setZFeed] = useState(0.45);
  const [xDistillate, setXDistillate] = useState(0.94);
  const [xBottoms, setXBottoms] = useState(0.05);
  const [qFeed, setQFeed] = useState(1.0);
  const [refluxRatio, setRefluxRatio] = useState(2.4);
  const [murphreeEff, setMurphreeEff] = useState(0.8);
  const [design, setDesign] = useState<DistillationDesignResult | null>(null);

  useEffect(() => {
    distillationService.listPresets().then((rows) => {
      if (rows.length > 0) setPresets(rows);
    });
  }, []);

  useEffect(() => {
    let mounted = true;
    distillationService
      .designColumn({
        presetId,
        pressureMmhg,
        zFeed,
        xDistillate,
        xBottoms,
        qFeed,
        refluxRatio,
        murphreeEfficiency: murphreeEff,
      })
      .then((res) => {
        if (mounted) setDesign(res);
      });
    return () => {
      mounted = false;
    };
  }, [presetId, pressureMmhg, zFeed, xDistillate, xBottoms, qFeed, refluxRatio, murphreeEff]);

  const handlePresetChange = (id: string) => {
    setPresetId(id);
    const found = presets.find((p) => p.id === id);
    if (found) {
      setZFeed(found.defaultZf);
      setXDistillate(found.defaultXd);
      setXBottoms(found.defaultXw);
      setRefluxRatio(found.defaultRefluxRatio);
    }
  };

  const renderMcCabeSvg = (res: DistillationDesignResult) => {
    const sx = (x: number) => 36 + x * 240;
    const sy = (y: number) => 260 - y * 240;
    const eqPoly = res.vleCurve.map((p) => `${sx(p.xLiquid).toFixed(1)},${sy(p.yVapor).toFixed(1)}`).join(' ');
    const stairPoly = res.stageStaircase.map((p) => `${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');
    const rectPoly = res.rectifyingLine.map((p) => `${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');
    const stripPoly = res.strippingLine.map((p) => `${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');

    return (
      <svg viewBox="0 0 300 290" className="w-full h-72 bg-surface-container-lowest rounded-xl border border-outline-variant/40">
        <line x1={sx(0)} y1={sy(0)} x2={sx(1)} y2={sy(0)} stroke="currentColor" strokeOpacity="0.25" />
        <line x1={sx(0)} y1={sy(0)} x2={sx(0)} y2={sy(1)} stroke="currentColor" strokeOpacity="0.25" />
        <line x1={sx(0)} y1={sy(0)} x2={sx(1)} y2={sy(1)} stroke="currentColor" strokeOpacity="0.25" strokeDasharray="3 3" />
        <polyline fill="none" stroke="rgb(59, 130, 246)" strokeWidth="2.4" points={eqPoly} />
        <polyline fill="none" stroke="rgb(16, 185, 129)" strokeWidth="2" points={rectPoly} />
        <polyline fill="none" stroke="rgb(245, 158, 11)" strokeWidth="2" points={stripPoly} />
        <polyline fill="none" stroke="rgb(239, 68, 68)" strokeWidth="1.6" points={stairPoly} />
        <circle cx={sx(res.qIntersection.x)} cy={sy(res.qIntersection.y)} r="4" fill="rgb(168, 85, 247)" />
        <text x="115" y="280" fontSize="10" fill="currentColor" opacity="0.7">
          Liquid Mole Fraction x ({res.lightKeyName})
        </text>
      </svg>
    );
  };

  return (
    <div className="bg-surface-container-low rounded-2xl border border-outline-variant/50 p-6 shadow-xs space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant/50 pb-4">
        <div>
          <h2 className="text-title-lg font-title-lg text-on-surface flex items-center gap-2">
            <Columns className="w-5 h-5 text-primary" />
            Binary Fractional Distillation & McCabe-Thiele VLE Designer
          </h2>
          <p className="text-body-sm text-on-surface-variant">
            Antoine vapor-pressure bubble-point root solver, Margules non-ideality, Underwood pinch R_min, and graphical McCabe-Thiele tray stepping.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4 bg-surface-container rounded-xl p-4 border border-outline-variant/50">
          <label className="block space-y-1">
            <span className="text-label-sm text-on-surface-variant">Binary Mixture</span>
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
              <span>Reflux Ratio (R = L/D)</span>
              <span className="font-mono text-primary">{refluxRatio.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.8}
              max={6.0}
              step={0.1}
              value={refluxRatio}
              onChange={(e) => setRefluxRatio(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div>
            <div className="flex justify-between text-body-xs mb-1">
              <span>Distillate Purity (xD)</span>
              <span className="font-mono text-primary">{(xDistillate * 100).toFixed(1)}%</span>
            </div>
            <input
              type="range"
              min={0.75}
              max={0.98}
              step={0.01}
              value={xDistillate}
              onChange={(e) => setXDistillate(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div>
            <div className="flex justify-between text-body-xs mb-1">
              <span>Feed Thermal Quality (q)</span>
              <span className="font-mono">{qFeed.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.0}
              max={1.2}
              step={0.1}
              value={qFeed}
              onChange={(e) => setQFeed(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div>
            <div className="flex justify-between text-body-xs mb-1">
              <span>Murphree Tray Efficiency (EMV)</span>
              <span className="font-mono">{(murphreeEff * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={1.0}
              step={0.05}
              value={murphreeEff}
              onChange={(e) => setMurphreeEff(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div>
            <div className="flex justify-between text-body-xs mb-1">
              <span>Column Pressure</span>
              <span className="font-mono">{pressureMmhg} mmHg</span>
            </div>
            <input
              type="range"
              min={250}
              max={1520}
              step={20}
              value={pressureMmhg}
              onChange={(e) => setPressureMmhg(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>
        </div>

        {design && (
          <div className="lg:col-span-2 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Theoretical Trays</div>
                <div className="text-title-md font-mono text-primary">{design.theoreticalStages}</div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Actual Trays (EMV)</div>
                <div className="text-title-md font-mono text-amber-600 dark:text-amber-400">
                  {design.actualStagesMurphree}
                </div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Optimal Feed Tray</div>
                <div className="text-title-md font-mono">Tray {design.optimalFeedStage}</div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Pinch R_min / α_avg</div>
                <div className="text-body-sm font-mono">
                  {design.rMinPinch.toFixed(2)} / {design.avgRelativeVolatility.toFixed(2)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              <div className="space-y-1.5">
                <h3 className="text-label-sm text-on-surface-variant flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-primary" /> McCabe-Thiele Equilibrium Staircase
                </h3>
                {renderMcCabeSvg(design)}
              </div>

              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40 space-y-2 text-body-xs">
                <h3 className="text-label-sm text-on-surface-variant flex items-center gap-1.5">
                  <Thermometer className="w-4 h-4 text-amber-500" /> VLE Boiling Envelope ({design.pressureMmhg} mmHg)
                </h3>
                <div className="max-h-56 overflow-y-auto">
                  <table className="w-full text-left font-mono">
                    <thead>
                      <tr className="border-b border-outline-variant/40 text-on-surface-variant">
                        <th className="py-1">x</th>
                        <th className="py-1">y</th>
                        <th className="py-1">T (°C)</th>
                        <th className="py-1">α12</th>
                      </tr>
                    </thead>
                    <tbody>
                      {design.vleCurve.filter((_, idx) => idx % 2 === 0).map((pt) => (
                        <tr key={pt.xLiquid} className="border-b border-outline-variant/20">
                          <td className="py-1">{pt.xLiquid.toFixed(2)}</td>
                          <td className="py-1 text-primary">{pt.yVapor.toFixed(3)}</td>
                          <td className="py-1">{pt.tempC.toFixed(1)}</td>
                          <td className="py-1">{pt.alphaRelative.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
