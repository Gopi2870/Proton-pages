import React, { useEffect, useState } from 'react';
import { Sliders, Layers, Activity } from 'lucide-react';
import { polyproticSpeciationService } from '../../../services/polyproticSpeciationService';
import {
  PolyproticAnalysisResult,
  PolyproticSystemSpec,
} from '../../../types/polyproticSpeciation';

const SPECIES_COLORS = [
  'rgb(59, 130, 246)',
  'rgb(16, 185, 129)',
  'rgb(245, 158, 11)',
  'rgb(244, 63, 94)',
];

export const PolyproticSpeciationWorkstation: React.FC = () => {
  const [systems, setSystems] = useState<PolyproticSystemSpec[]>([]);
  const [systemId, setSystemId] = useState('poly-phosphoric');
  const [totalConcM, setTotalConcM] = useState(0.1);
  const [targetPh, setTargetPh] = useState(7.21);
  const [result, setResult] = useState<PolyproticAnalysisResult | null>(null);

  useEffect(() => {
    polyproticSpeciationService.listSystems().then((rows) => {
      if (rows.length > 0) setSystems(rows);
    });
  }, []);

  useEffect(() => {
    let mounted = true;
    polyproticSpeciationService
      .analyze({ systemId, totalConcM, targetPh })
      .then((res) => {
        if (mounted) setResult(res);
      });
    return () => {
      mounted = false;
    };
  }, [systemId, totalConcM, targetPh]);

  const renderAlphaSvg = (res: PolyproticAnalysisResult) => {
    const pts = res.curve;
    if (pts.length < 2) return null;
    const nSpecies = res.system.speciesLabels.length;
    const sx = (ph: number) => 32 + (ph / 14) * 305;
    const sy = (frac: number) => 145 - frac * 120;

    return (
      <svg viewBox="0 0 355 170" className="w-full h-48 bg-surface-container-lowest rounded-xl border border-outline-variant/40">
        <line x1="32" y1="20" x2="32" y2="145" stroke="currentColor" strokeOpacity="0.25" />
        <line x1="32" y1="145" x2="340" y2="145" stroke="currentColor" strokeOpacity="0.25" />
        <line
          x1={sx(targetPh)}
          y1="20"
          x2={sx(targetPh)}
          y2="145"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeDasharray="3 3"
        />
        {Array.from({ length: nSpecies }).map((_, j) => {
          const poly = pts
            .map((p) => `${sx(p.ph).toFixed(1)},${sy(p.fractions[j] ?? 0).toFixed(1)}`)
            .join(' ');
          return (
            <polyline
              key={j}
              fill="none"
              stroke={SPECIES_COLORS[j % SPECIES_COLORS.length]}
              strokeWidth="2.3"
              points={poly}
            />
          );
        })}
        <text x="135" y="163" fontSize="10" fill="currentColor" opacity="0.7">
          Solution pH (0–14) | αj Fractional Distribution
        </text>
      </svg>
    );
  };

  return (
    <div className="bg-surface-container-low rounded-2xl border border-outline-variant/50 p-6 shadow-xs space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant/50 pb-4">
        <div>
          <h2 className="text-title-lg font-title-lg text-on-surface flex items-center gap-2">
            <Sliders className="w-5 h-5 text-primary" />
            Polyprotic Acid-Base Alpha Speciation &amp; Buffer Capacity Lab
          </h2>
          <p className="text-body-sm text-on-surface-variant">
            Fractional ionization diagrams α_j(pH), amino acid isoelectric points (pI), and Van Slyke buffer capacity β(pH).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4 bg-surface-container rounded-xl p-4 border border-outline-variant/50">
          <label className="block space-y-1 text-body-xs">
            <span className="text-on-surface-variant">Polyprotic / Amino Acid System</span>
            <select
              value={systemId}
              onChange={(e) => setSystemId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/60"
            >
              {systems.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.formula})
                </option>
              ))}
            </select>
          </label>

          <div>
            <div className="flex justify-between text-body-xs mb-1">
              <span>Inspect Target pH</span>
              <span className="font-mono text-primary">pH {targetPh.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={14}
              step={0.1}
              value={targetPh}
              onChange={(e) => setTargetPh(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div>
            <div className="flex justify-between text-body-xs mb-1">
              <span>Total Analytical Conc (C_T)</span>
              <span className="font-mono">{totalConcM.toFixed(2)} M</span>
            </div>
            <input
              type="range"
              min={0.02}
              max={1.0}
              step={0.02}
              value={totalConcM}
              onChange={(e) => setTotalConcM(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          {result && (
            <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-body-xs space-y-1">
              <div className="font-mono text-primary">pKa = [{result.system.pkaValues.join(', ')}]</div>
              <div className="text-on-surface-variant">{result.system.notes}</div>
            </div>
          )}
        </div>

        {result && (
          <div className="lg:col-span-2 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Dominant Species</div>
                <div className="text-title-md font-mono text-primary">{result.dominantSpecies}</div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5" /> Buffer Capacity β
                </div>
                <div className="text-title-md font-mono">{result.bufferCapacityAtPh.toFixed(4)} M/pH</div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Isoelectric pI</div>
                <div className="text-title-md font-mono">
                  {result.isoelectricPointPi !== null ? `pI ${result.isoelectricPointPi.toFixed(2)}` : 'Non-zwitterionic'}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {Object.entries(result.fractionsAtPh).map(([lbl, frac], idx) => (
                <span
                  key={lbl}
                  className="px-3 py-1 rounded-lg bg-surface-container border border-outline-variant/50 text-body-xs font-mono"
                >
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-full mr-1.5"
                    style={{ backgroundColor: SPECIES_COLORS[idx % SPECIES_COLORS.length] }}
                  />
                  {lbl}: {(frac * 100).toFixed(1)}%
                </span>
              ))}
            </div>

            <div className="space-y-1.5">
              <h3 className="text-label-sm text-on-surface-variant flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-primary" /> Bjerrum / Alpha Speciation Curves vs. pH
              </h3>
              {renderAlphaSvg(result)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
