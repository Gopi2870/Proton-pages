import React, { useEffect, useState } from 'react';
import { dftBenchmarkService } from '../../../services/dftBenchmarkService';
import type {
  BasisSetSpec,
  DftBenchmarkResponse,
  DftFunctionalSpec,
} from '../../../types/dftBenchmark';

export const DftBenchmarkWorkstation: React.FC = () => {
  const [functionals, setFunctionals] = useState<DftFunctionalSpec[]>([]);
  const [basisSets, setBasisSets] = useState<BasisSetSpec[]>([]);
  const [functionalId, setFunctionalId] = useState('wb97xd');
  const [basisSetId, setBasisSetId] = useState('def2-tzvp');
  const [targetProperty, setTargetProperty] = useState<'thermochemistry' | 'barriers' | 'noncovalent'>('thermochemistry');
  const [heavyAtoms, setHeavyAtoms] = useState(12);
  const [includeDispersion, setIncludeDispersion] = useState(true);
  const [result, setResult] = useState<DftBenchmarkResponse | null>(null);

  useEffect(() => {
    void dftBenchmarkService.listFunctionals().then(setFunctionals);
    void dftBenchmarkService.listBasisSets().then(setBasisSets);
  }, []);

  useEffect(() => {
    void dftBenchmarkService
      .evaluate({
        functional_id: functionalId,
        basis_set_id: basisSetId,
        target_property: targetProperty,
        heavy_atom_count: heavyAtoms,
        include_dispersion: includeDispersion,
      })
      .then(setResult);
  }, [functionalId, basisSetId, targetProperty, heavyAtoms, includeDispersion]);

  return (
    <div className="space-y-4 rounded-xl border border-slate-700/60 bg-slate-900/70 p-5 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-cyan-300">
            DFT Functional &amp; Basis Set Benchmark Engine
          </h2>
          <p className="text-xs text-slate-400">
            Jacob&apos;s Ladder accuracy vs. N³ computational scaling &amp; BSSE analysis
          </p>
        </div>
        {result && (
          <span className="rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-medium text-cyan-200">
            {result.accuracy_tier}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <label className="text-xs">
          <span className="mb-1 block text-slate-400">DFT Functional</span>
          <select
            value={functionalId}
            onChange={(e) => setFunctionalId(e.target.value)}
            className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1.5 text-sm"
          >
            {functionals.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} ({f.rung})
              </option>
            ))}
          </select>
        </label>

        <label className="text-xs">
          <span className="mb-1 block text-slate-400">Basis Set</span>
          <select
            value={basisSetId}
            onChange={(e) => setBasisSetId(e.target.value)}
            className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1.5 text-sm"
          >
            {basisSets.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} ({b.zeta})
              </option>
            ))}
          </select>
        </label>

        <label className="text-xs">
          <span className="mb-1 block text-slate-400">Target Property</span>
          <select
            value={targetProperty}
            onChange={(e) =>
              setTargetProperty(e.target.value as 'thermochemistry' | 'barriers' | 'noncovalent')
            }
            className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1.5 text-sm"
          >
            <option value="thermochemistry">Thermochemistry</option>
            <option value="barriers">Reaction Barriers</option>
            <option value="noncovalent">Non-Covalent Interactions</option>
          </select>
        </label>

        <label className="text-xs">
          <span className="mb-1 block text-slate-400">Heavy Atoms: {heavyAtoms}</span>
          <input
            type="range"
            min={4}
            max={60}
            value={heavyAtoms}
            onChange={(e) => setHeavyAtoms(Number(e.target.value))}
            className="w-full accent-cyan-400"
          />
        </label>
      </div>

      <label className="inline-flex items-center gap-2 text-xs text-slate-300">
        <input
          type="checkbox"
          checked={includeDispersion}
          onChange={(e) => setIncludeDispersion(e.target.checked)}
        />
        Include empirical dispersion correction (D3/D4)
      </label>

      {result && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="rounded-lg bg-slate-800/80 p-3">
            <div className="text-xs text-slate-400">Predicted MAE</div>
            <div className="text-lg font-semibold text-emerald-300">
              {result.predicted_mae_kcal.toFixed(2)} kcal/mol
            </div>
          </div>
          <div className="rounded-lg bg-slate-800/80 p-3">
            <div className="text-xs text-slate-400">BSSE Penalty</div>
            <div className="text-lg font-semibold text-amber-300">
              {result.bsse_contribution_kcal.toFixed(2)} kcal/mol
            </div>
          </div>
          <div className="rounded-lg bg-slate-800/80 p-3">
            <div className="text-xs text-slate-400">Relative Compute Cost</div>
            <div className="text-lg font-semibold text-cyan-300">
              {result.relative_compute_cost.toFixed(1)}x
            </div>
          </div>
          <div className="rounded-lg bg-slate-800/80 p-3">
            <div className="text-xs text-slate-400">HF Exchange</div>
            <div className="text-lg font-semibold text-purple-300">
              {result.functional.hf_exchange_pct}%
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
