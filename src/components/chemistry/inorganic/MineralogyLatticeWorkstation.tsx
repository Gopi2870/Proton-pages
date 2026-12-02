import React, { useEffect, useState } from 'react';
import { Gem, Box, Search } from 'lucide-react';
import { mineralogyLatticeService } from '../../../services/mineralogyLatticeService';
import {
  LatticeEnergyResult,
  MineralLatticeEntry,
  ShannonIonSpec,
} from '../../../types/mineralogyLattice';

export const MineralogyLatticeWorkstation: React.FC = () => {
  const [minerals, setMinerals] = useState<MineralLatticeEntry[]>([]);
  const [ions, setIons] = useState<ShannonIonSpec[]>([]);
  const [search, setSearch] = useState('');
  const [cationId, setCationId] = useState('sh-na');
  const [anionId, setAnionId] = useState('sh-cl');
  const [lattice, setLattice] = useState<LatticeEnergyResult | null>(null);

  useEffect(() => {
    mineralogyLatticeService.listIons().then(setIons);
  }, []);

  useEffect(() => {
    let mounted = true;
    mineralogyLatticeService.listMinerals(search.trim() || undefined).then((rows) => {
      if (mounted) setMinerals(rows);
    });
    return () => {
      mounted = false;
    };
  }, [search]);

  useEffect(() => {
    let mounted = true;
    mineralogyLatticeService.computeKapustinskii(cationId, anionId).then((res) => {
      if (mounted) setLattice(res);
    });
    return () => {
      mounted = false;
    };
  }, [cationId, anionId]);

  const cations = ions.filter((i) => i.kind === 'cation');
  const anions = ions.filter((i) => i.kind === 'anion');

  return (
    <div className="bg-surface-container-low rounded-2xl border border-outline-variant/50 p-6 shadow-xs space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant/50 pb-4">
        <div>
          <h2 className="text-title-lg font-title-lg text-on-surface flex items-center gap-2">
            <Gem className="w-5 h-5 text-primary" />
            Inorganic Mineralogy, Crystal Lattices &amp; Kapustinskii Lab
          </h2>
          <p className="text-body-sm text-on-surface-variant">
            Shannon crystal radii, radius-ratio polyhedral coordination rules, Kapustinskii lattice energies, and Born-Haber solution enthalpies.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter minerals or space group..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-surface-container border border-outline-variant/60 text-body-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4 bg-surface-container rounded-xl p-4 border border-outline-variant/50">
          <div className="text-label-md font-medium text-on-surface flex items-center gap-1.5">
            <Box className="w-4 h-4 text-primary" /> Kapustinskii Ionic Lattice Builder
          </div>

          <label className="block space-y-1 text-body-xs">
            <span className="text-on-surface-variant">Cation (Shannon Radius &amp; Charge)</span>
            <select
              value={cationId}
              onChange={(e) => setCationId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/60"
            >
              {cations.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.symbol} (r = {c.radiusPm} pm)
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1 text-body-xs">
            <span className="text-on-surface-variant">Anion (Shannon Radius &amp; Charge)</span>
            <select
              value={anionId}
              onChange={(e) => setAnionId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/60"
            >
              {anions.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.symbol} (r = {a.radiusPm} pm)
                </option>
              ))}
            </select>
          </label>

          {lattice && (
            <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 space-y-2 text-body-xs">
              <div className="text-title-md font-mono text-primary font-bold">{lattice.formulaUnit}</div>
              <div>Geometry: {lattice.predictedGeometry}</div>
              <div className="font-mono">r+ / r- = {lattice.radiusRatioRcRa} | r0 = {lattice.interionicDistancePm} pm</div>
              <div className="font-mono text-emerald-600 dark:text-emerald-400">
                U_Kap = {lattice.kapustinskiiUKjMol} kJ/mol
              </div>
              <div className="text-on-surface-variant">
                Est. ΔH_soln = {lattice.estimatedEnthalpySolutionKjMol} kJ/mol ({lattice.dissolutionThermodynamics})
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 overflow-x-auto rounded-xl border border-outline-variant/50 bg-surface-container">
          <table className="w-full text-left border-collapse text-body-xs">
            <thead>
              <tr className="border-b border-outline-variant/50 bg-surface-container-high text-on-surface-variant">
                <th className="py-2.5 px-3">Mineral</th>
                <th className="py-2.5 px-3">Formula</th>
                <th className="py-2.5 px-3">Space Group</th>
                <th className="py-2.5 px-3">Madelung M</th>
                <th className="py-2.5 px-3">U_exp (kJ/mol)</th>
              </tr>
            </thead>
            <tbody>
              {minerals.map((m) => (
                <tr key={m.id} className="border-b border-outline-variant/30 hover:bg-surface-container-low">
                  <td className="py-2 px-3 font-medium text-on-surface">{m.name}</td>
                  <td className="py-2 px-3 font-mono text-primary">{m.formula}</td>
                  <td className="py-2 px-3 font-mono">{m.crystalSystem}</td>
                  <td className="py-2 px-3 font-mono">{m.madelungConstant ?? '—'}</td>
                  <td className="py-2 px-3 font-mono">{m.latticeEnergyExpKj ?? 'Network'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
