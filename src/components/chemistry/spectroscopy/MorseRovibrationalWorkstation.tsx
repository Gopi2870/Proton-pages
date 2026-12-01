import React, { useEffect, useState } from 'react';
import { AudioWaveform, Flame, Sparkles } from 'lucide-react';
import { morseRovibrationalService } from '../../../services/morseRovibrationalService';
import {
  DiatomicSpec,
  MorseRovibrationalResult,
} from '../../../types/morseRovibrational';

export const MorseRovibrationalWorkstation: React.FC = () => {
  const [molecules, setMolecules] = useState<DiatomicSpec[]>([]);
  const [moleculeId, setMoleculeId] = useState('mol-hcl-35');
  const [temperatureK, setTemperatureK] = useState(298.15);
  const [vUpper, setVUpper] = useState(1);
  const [jMax, setJMax] = useState(14);
  const [result, setResult] = useState<MorseRovibrationalResult | null>(null);

  useEffect(() => {
    morseRovibrationalService.listMolecules().then((rows) => {
      if (rows.length > 0) setMolecules(rows);
    });
  }, []);

  useEffect(() => {
    let mounted = true;
    morseRovibrationalService
      .simulate({ moleculeId, temperatureK, vUpper, jMax })
      .then((res) => {
        if (mounted) setResult(res);
      });
    return () => {
      mounted = false;
    };
  }, [moleculeId, temperatureK, vUpper, jMax]);

  const renderStickSpectrumSvg = (res: MorseRovibrationalResult) => {
    const lines = res.rovibrationalLines;
    if (lines.length === 0) return null;
    const minWn = lines[0].wavenumberCm1 - 25;
    const maxWn = lines[lines.length - 1].wavenumberCm1 + 25;
    const span = Math.max(10, maxWn - minWn);

    return (
      <svg viewBox="0 0 380 175" className="w-full h-48 bg-surface-container-lowest rounded-xl border border-outline-variant/40">
        <line x1="25" y1="145" x2="360" y2="145" stroke="currentColor" strokeOpacity="0.3" />
        {/* Missing Q-branch dashed band origin */}
        <line
          x1={25 + ((res.overtoneTransitionCm1 - minWn) / span) * 330}
          y1="20"
          x2={25 + ((res.overtoneTransitionCm1 - minWn) / span) * 330}
          y2="145"
          stroke="currentColor"
          strokeOpacity="0.25"
          strokeDasharray="3 3"
        />
        {lines.map((ln) => {
          const x = 25 + ((ln.wavenumberCm1 - minWn) / span) * 330;
          const yTop = 145 - ln.relativeIntensity * 115;
          const color = ln.branch === 'P' ? 'rgb(244, 63, 94)' : 'rgb(59, 130, 246)';
          return (
            <line
              key={ln.label}
              x1={x.toFixed(1)}
              y1="145"
              x2={x.toFixed(1)}
              y2={yTop.toFixed(1)}
              stroke={color}
              strokeWidth="2"
            />
          );
        })}
        <text x="120" y="164" fontSize="10" fill="currentColor" opacity="0.7">
          Wavenumber (cm⁻¹) | Red = P-branch, Blue = R-branch
        </text>
      </svg>
    );
  };

  return (
    <div className="bg-surface-container-low rounded-2xl border border-outline-variant/50 p-6 shadow-xs space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant/50 pb-4">
        <div>
          <h2 className="text-title-lg font-title-lg text-on-surface flex items-center gap-2">
            <AudioWaveform className="w-5 h-5 text-primary" />
            Morse Anharmonic Oscillator & Rovibrational P/R-Branch IR Lab
          </h2>
          <p className="text-body-sm text-on-surface-variant">
            Birge-Sponer vibrational ladder compression, bond dissociation energy (De / D0), isotopologue shifts, and αe-coupled P/R IR bands.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4 bg-surface-container rounded-xl p-4 border border-outline-variant/50">
          <label className="block space-y-1">
            <span className="text-label-sm text-on-surface-variant">Diatomic Molecule / Isotopologue</span>
            <select
              value={moleculeId}
              onChange={(e) => setMoleculeId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/60 text-body-xs"
            >
              {molecules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} — {m.formula}
                </option>
              ))}
            </select>
          </label>

          <div>
            <div className="flex justify-between text-body-xs mb-1">
              <span>Gas Temperature (Boltzmann J Distribution)</span>
              <span className="font-mono text-primary">{temperatureK.toFixed(1)} K</span>
            </div>
            <input
              type="range"
              min={100}
              max={1200}
              step={25}
              value={temperatureK}
              onChange={(e) => setTemperatureK(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div className="flex gap-2">
            {[1, 2, 3].map((v) => (
              <button
                key={v}
                onClick={() => setVUpper(v)}
                className={`flex-1 py-1.5 rounded-xl text-label-sm transition-colors ${
                  vUpper === v
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'bg-surface-container-low text-on-surface-variant'
                }`}
              >
                {v === 1 ? 'v=0->1 Fund.' : v === 2 ? 'v=0->2 1st Over.' : 'v=0->3 2nd Over.'}
              </button>
            ))}
          </div>

          <div>
            <div className="flex justify-between text-body-xs mb-1">
              <span>Rotational Cutoff (J_max)</span>
              <span className="font-mono">{jMax}</span>
            </div>
            <input
              type="range"
              min={6}
              max={24}
              step={2}
              value={jMax}
              onChange={(e) => setJMax(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>
        </div>

        {result && (
          <div className="lg:col-span-2 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Band Origin ν</div>
                <div className="text-title-md font-mono text-primary">
                  {result.overtoneTransitionCm1.toFixed(1)} cm⁻¹
                </div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" /> Birge-Sponer D0
                </div>
                <div className="text-title-md font-mono">{result.dissociationD0KjMol.toFixed(1)} kJ/mol</div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Most Populated J</div>
                <div className="text-title-md font-mono">J = {result.jMostPopulated}</div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">IR Selection</div>
                <div className="text-body-sm font-mono">
                  {result.molecule.irActive ? 'IR Active (Δv=±1)' : 'Homonuclear (Raman)'}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-label-sm text-on-surface-variant flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-primary" /> Rovibrational P/R-Branch Spectrum (Absent Q-Branch)
              </h3>
              {renderStickSpectrumSvg(result)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
