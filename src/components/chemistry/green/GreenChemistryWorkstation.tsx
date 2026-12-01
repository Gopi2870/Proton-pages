import React, { useEffect, useState } from 'react';
import { Leaf, Recycle, ShieldAlert } from 'lucide-react';
import { greenChemistryService } from '../../../services/greenChemistryService';
import {
  GreenMetricsResult,
  GreenProcessBenchmark,
  GreenSolventProfile,
} from '../../../types/greenChemistry';

export const GreenChemistryWorkstation: React.FC = () => {
  const [solvents, setSolvents] = useState<GreenSolventProfile[]>([]);
  const [benchmarks, setBenchmarks] = useState<GreenProcessBenchmark[]>([]);

  const [reactantsMassKg, setReactantsMassKg] = useState(1.38);
  const [stoichMwSum, setStoichMwSum] = useState(524.6);
  const [productMw, setProductMw] = useState(474.58);
  const [solventId, setSolventId] = useState('solv-etoac');
  const [solventMassKg, setSolventMassKg] = useState(4.8);
  const [recoveryPct, setRecoveryPct] = useState(85);
  const [aqueousWasteKg, setAqueousWasteKg] = useState(1.5);
  const [result, setResult] = useState<GreenMetricsResult | null>(null);

  useEffect(() => {
    greenChemistryService.listSolvents().then((rows) => {
      if (rows.length > 0) setSolvents(rows);
    });
    greenChemistryService.listBenchmarks().then(setBenchmarks);
  }, []);

  useEffect(() => {
    let mounted = true;
    greenChemistryService
      .evaluateProcess({
        productMassKg: 1.0,
        reactantsMassKg,
        stoichReactantsMwSum: stoichMwSum,
        productMw,
        solventId,
        solventMassKg,
        solventRecoveryFraction: recoveryPct / 100,
        aqueousWasteKg,
      })
      .then((res) => {
        if (mounted) setResult(res);
      });
    return () => {
      mounted = false;
    };
  }, [reactantsMassKg, stoichMwSum, productMw, solventId, solventMassKg, recoveryPct, aqueousWasteKg]);

  const applyBenchmark = (b: GreenProcessBenchmark) => {
    setReactantsMassKg(b.reactantsMassKg);
    setStoichMwSum(b.stoichReactantsMwSum);
    setProductMw(b.productMw);
    setSolventId(b.solventId);
    setSolventMassKg(b.solventMassKg);
    setRecoveryPct(Math.round(b.solventRecoveryFraction * 100));
    setAqueousWasteKg(b.aqueousWasteKg);
  };

  return (
    <div className="bg-surface-container-low rounded-2xl border border-outline-variant/50 p-6 shadow-xs space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant/50 pb-4">
        <div>
          <h2 className="text-title-lg font-title-lg text-on-surface flex items-center gap-2">
            <Leaf className="w-5 h-5 text-emerald-500" />
            Green Chemistry Sustainability, E-Factor & CHEM21 Solvent Selector
          </h2>
          <p className="text-body-sm text-on-surface-variant">
            Trost Atom Economy, Sheldon E-Factor, Process Mass Intensity (PMI), and CHEM21 Safety/Health/Environment solvent substitution guide.
          </p>
        </div>
      </div>

      {benchmarks.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {benchmarks.map((b) => (
            <button
              key={b.id}
              onClick={() => applyBenchmark(b)}
              className="px-3 py-1.5 rounded-xl bg-surface-container border border-outline-variant/50 hover:border-primary text-body-xs"
            >
              Load: {b.name}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4 bg-surface-container rounded-xl p-4 border border-outline-variant/50">
          <label className="block space-y-1">
            <span className="text-label-sm text-on-surface-variant">Process Solvent (CHEM21 Guide)</span>
            <select
              value={solventId}
              onChange={(e) => setSolventId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/60 text-body-xs"
            >
              {solvents.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.tier})
                </option>
              ))}
            </select>
          </label>

          <div>
            <div className="flex justify-between text-body-xs mb-1">
              <span>Solvent Mass per 1 kg Product</span>
              <span className="font-mono">{solventMassKg.toFixed(1)} kg</span>
            </div>
            <input
              type="range"
              min={1}
              max={100}
              step={1}
              value={solventMassKg}
              onChange={(e) => setSolventMassKg(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div>
            <div className="flex justify-between text-body-xs mb-1">
              <span>Distillation Solvent Recovery</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400">{recoveryPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={95}
              step={5}
              value={recoveryPct}
              onChange={(e) => setRecoveryPct(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div>
            <div className="flex justify-between text-body-xs mb-1">
              <span>Aqueous Workup Waste</span>
              <span className="font-mono">{aqueousWasteKg.toFixed(1)} kg</span>
            </div>
            <input
              type="range"
              min={0}
              max={40}
              step={0.5}
              value={aqueousWasteKg}
              onChange={(e) => setAqueousWasteKg(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>
        </div>

        {result && (
          <div className="lg:col-span-2 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Net E-Factor</div>
                <div className="text-title-md font-mono text-primary">{result.eFactorNet.toFixed(2)}</div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">PMI (kg in / kg out)</div>
                <div className="text-title-md font-mono">{result.processMassIntensityPmi.toFixed(2)}</div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Atom Economy</div>
                <div className="text-title-md font-mono text-emerald-600 dark:text-emerald-400">
                  {result.atomEconomyPct.toFixed(1)}%
                </div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">CHEM21 Tier</div>
                <div className="text-body-sm font-semibold">{result.solvent.tier}</div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-surface-container border border-outline-variant/50 space-y-2">
              <div className="flex items-center justify-between text-title-sm font-medium">
                <span className="flex items-center gap-1.5">
                  <Recycle className="w-4 h-4 text-emerald-500" /> {result.sustainabilityRating}
                </span>
                <span className="text-body-xs text-on-surface-variant">{result.industrySectorBenchmark}</span>
              </div>
              <div className="space-y-1 text-body-xs text-on-surface-variant pt-1">
                {result.recommendations.map((rec, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <ShieldAlert className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
