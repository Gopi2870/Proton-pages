import React, { useEffect, useState } from 'react';
import { Activity, Plus, Trash2, Zap } from 'lucide-react';
import { electrolyteService } from '../../../services/electrolyteService';
import {
  ActivityModelType,
  ElectrolyteAnalysisResult,
  ElectrolyteSaltSpec,
  SolutionSaltInput,
} from '../../../types/electrolyte';

export const ElectrolyteActivityWorkstation: React.FC = () => {
  const [saltsCatalog, setSaltsCatalog] = useState<ElectrolyteSaltSpec[]>([]);
  const [solutionSalts, setSolutionSalts] = useState<SolutionSaltInput[]>([
    { saltId: 'salt-nacl', molarityM: 0.05 },
  ]);
  const [temperatureK, setTemperatureK] = useState(298.15);
  const [model, setModel] = useState<ActivityModelType>('extended_dh');
  const [result, setResult] = useState<ElectrolyteAnalysisResult | null>(null);

  useEffect(() => {
    electrolyteService.listSalts().then((rows) => {
      if (rows.length > 0) setSaltsCatalog(rows);
    });
  }, []);

  useEffect(() => {
    let mounted = true;
    electrolyteService.analyzeSolution(solutionSalts, temperatureK, model).then((res) => {
      if (mounted) setResult(res);
    });
    return () => {
      mounted = false;
    };
  }, [solutionSalts, temperatureK, model]);

  const addSalt = () => {
    if (solutionSalts.length >= 4) return;
    setSolutionSalts([...solutionSalts, { saltId: 'salt-cacl2', molarityM: 0.01 }]);
  };

  const removeSalt = (idx: number) => {
    if (solutionSalts.length <= 1) return;
    setSolutionSalts(solutionSalts.filter((_, i) => i !== idx));
  };

  const renderConductivitySvg = (res: ElectrolyteAnalysisResult) => {
    const pts = res.molarConductivityCurve;
    if (pts.length < 2) return null;
    const maxSqrt = Math.max(...pts.map((p) => p.sqrtC), 0.35);
    const maxL = Math.max(...pts.map((p) => p.lambdaM), 100) * 1.1;
    const poly = pts
      .map((p) => {
        const x = 40 + (p.sqrtC / maxSqrt) * 280;
        const y = 140 - (p.lambdaM / maxL) * 115;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
    return (
      <svg viewBox="0 0 340 165" className="w-full h-44 bg-surface-container-lowest rounded-xl border border-outline-variant/40">
        <line x1="40" y1="20" x2="40" y2="140" stroke="currentColor" strokeOpacity="0.25" />
        <line x1="40" y1="140" x2="325" y2="140" stroke="currentColor" strokeOpacity="0.25" />
        <polyline fill="none" stroke="rgb(59, 130, 246)" strokeWidth="2.5" points={poly} />
        {pts.map((p, idx) => {
          const x = 40 + (p.sqrtC / maxSqrt) * 280;
          const y = 140 - (p.lambdaM / maxL) * 115;
          return <circle key={idx} cx={x} cy={y} r="3" fill="rgb(59, 130, 246)" />;
        })}
        <text x="140" y="158" fontSize="10" fill="currentColor" opacity="0.65">
          sqrt(c) (mol/L)^0.5
        </text>
        <text x="8" y="85" fontSize="10" fill="currentColor" opacity="0.65" transform="rotate(-90 12 85)">
          Λm (S·cm²/mol)
        </text>
      </svg>
    );
  };

  return (
    <div className="bg-surface-container-low rounded-2xl border border-outline-variant/50 p-6 shadow-xs space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant/50 pb-4">
        <div>
          <h2 className="text-title-lg font-title-lg text-on-surface flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            Electrolyte Activity, Debye-Hückel & Kohlrausch Conductivity Lab
          </h2>
          <p className="text-body-sm text-on-surface-variant">
            Multi-salt ionic strength, Kielland single-ion activities, Malmberg-Maryott water ε(T), and strong/weak conductivity curves.
          </p>
        </div>

        <div className="flex gap-2">
          {(['limiting_dh', 'extended_dh', 'davies'] as ActivityModelType[]).map((m) => (
            <button
              key={m}
              onClick={() => setModel(m)}
              className={`px-3 py-1.5 rounded-xl text-label-sm transition-colors ${
                model === m
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {m === 'limiting_dh' ? 'Limiting DH' : m === 'extended_dh' ? 'Extended DH (Kielland)' : 'Davies Eq.'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4 bg-surface-container rounded-xl p-4 border border-outline-variant/50">
          <div className="flex items-center justify-between">
            <span className="text-label-md font-medium text-on-surface">Dissolved Electrolytes</span>
            <button
              onClick={addSalt}
              className="text-label-xs px-2.5 py-1 rounded-lg bg-primary/15 text-primary flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add Salt
            </button>
          </div>

          <div className="space-y-3">
            {solutionSalts.map((s, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/40 space-y-2">
                <div className="flex items-center gap-2">
                  <select
                    value={s.saltId}
                    onChange={(e) => {
                      const next = [...solutionSalts];
                      next[idx] = { ...s, saltId: e.target.value };
                      setSolutionSalts(next);
                    }}
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-surface-container border border-outline-variant/60 text-body-xs"
                  >
                    {saltsCatalog.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.formula} — {opt.name}
                      </option>
                    ))}
                  </select>
                  {solutionSalts.length > 1 && (
                    <button onClick={() => removeSalt(idx)} className="text-rose-500 p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div>
                  <div className="flex justify-between text-body-xs text-on-surface-variant mb-1">
                    <span>Molarity</span>
                    <span className="font-mono text-primary">{s.molarityM.toFixed(3)} M</span>
                  </div>
                  <input
                    type="range"
                    min={0.002}
                    max={0.5}
                    step={0.002}
                    value={s.molarityM}
                    onChange={(e) => {
                      const next = [...solutionSalts];
                      next[idx] = { ...s, molarityM: Number(e.target.value) };
                      setSolutionSalts(next);
                    }}
                    className="w-full accent-primary"
                  />
                </div>
              </div>
            ))}
          </div>

          <div>
            <div className="flex justify-between text-body-xs text-on-surface-variant mb-1">
              <span>Temperature</span>
              <span className="font-mono text-on-surface">
                {temperatureK.toFixed(2)} K ({(temperatureK - 273.15).toFixed(1)} °C)
              </span>
            </div>
            <input
              type="range"
              min={273.15}
              max={353.15}
              step={1}
              value={temperatureK}
              onChange={(e) => setTemperatureK(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>
        </div>

        {result && (
          <div className="lg:col-span-2 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Ionic Strength (I)</div>
                <div className="text-title-md font-mono text-primary">{result.ionicStrengthM.toFixed(4)} M</div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Mean γ± (Primary)</div>
                <div className="text-title-md font-mono text-on-surface">{result.meanIonicGammaPrimary.toFixed(4)}</div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Conductivity (κ)</div>
                <div className="text-title-md font-mono text-emerald-600 dark:text-emerald-400">
                  {result.specificConductivityMsCm.toFixed(2)} mS/cm
                </div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">ε(H2O) / DH A</div>
                <div className="text-body-sm font-mono">
                  {result.dielectricConstantWater.toFixed(1)} / {result.debyeHuckelA.toFixed(3)}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-outline-variant/50 bg-surface-container">
              <table className="w-full text-left border-collapse text-body-sm">
                <thead>
                  <tr className="border-b border-outline-variant/50 bg-surface-container-high text-label-sm text-on-surface-variant">
                    <th className="py-2 px-3">Ion</th>
                    <th className="py-2 px-3">z</th>
                    <th className="py-2 px-3">Stoichiometric [c] (M)</th>
                    <th className="py-2 px-3">Activity Coeff (γ_i)</th>
                    <th className="py-2 px-3">Effective Activity (a_i)</th>
                  </tr>
                </thead>
                <tbody>
                  {result.ions.map((ion) => (
                    <tr key={ion.ionId} className="border-b border-outline-variant/30">
                      <td className="py-2 px-3 font-mono font-semibold text-primary">{ion.symbol}</td>
                      <td className="py-2 px-3 font-mono">{ion.chargeZ > 0 ? `+${ion.chargeZ}` : ion.chargeZ}</td>
                      <td className="py-2 px-3 font-mono">{ion.concentrationM.toFixed(4)}</td>
                      <td className="py-2 px-3 font-mono font-semibold">{ion.gamma.toFixed(4)}</td>
                      <td className="py-2 px-3 font-mono text-on-surface">{ion.activityM.toFixed(4)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-2">
              <h3 className="text-label-md text-on-surface-variant flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-primary" /> Kohlrausch / Ostwald Molar Conductivity Λm vs sqrt(c)
              </h3>
              {renderConductivitySvg(result)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
