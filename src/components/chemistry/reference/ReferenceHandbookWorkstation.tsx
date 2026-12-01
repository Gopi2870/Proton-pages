import React, { useEffect, useState } from 'react';
import { BookOpen, Search, Zap, FlaskConical, Thermometer, Droplets } from 'lucide-react';
import { referenceHandbookService } from '../../../services/referenceHandbookService';
import {
  PkaEntry,
  RedoxCellPairResult,
  RedoxHalfCellEntry,
  SolventEntry,
  ThermochemEntry,
} from '../../../types/referenceHandbook';

type HandbookTab = 'pka' | 'redox' | 'thermochem' | 'solvents';

export const ReferenceHandbookWorkstation: React.FC = () => {
  const [activeTab, setActiveTab] = useState<HandbookTab>('pka');
  const [search, setSearch] = useState('');

  const [pkaRows, setPkaRows] = useState<PkaEntry[]>([]);
  const [redoxRows, setRedoxRows] = useState<RedoxHalfCellEntry[]>([]);
  const [thermoRows, setThermoRows] = useState<ThermochemEntry[]>([]);
  const [solventRows, setSolventRows] = useState<SolventEntry[]>([]);

  const [cathodeId, setCathodeId] = useState('redox-cu2-cu');
  const [anodeId, setAnodeId] = useState('redox-zn2');
  const [cellResult, setCellResult] = useState<RedoxCellPairResult | null>(null);

  useEffect(() => {
    let mounted = true;
    const term = search.trim() || undefined;
    if (activeTab === 'pka') {
      referenceHandbookService.listPka(term).then((rows) => {
        if (mounted) setPkaRows(rows);
      });
    } else if (activeTab === 'redox') {
      referenceHandbookService.listRedox(term).then((rows) => {
        if (mounted) setRedoxRows(rows);
      });
    } else if (activeTab === 'thermochem') {
      referenceHandbookService.listThermochem(term).then((rows) => {
        if (mounted) setThermoRows(rows);
      });
    } else {
      referenceHandbookService.listSolvents(term).then((rows) => {
        if (mounted) setSolventRows(rows);
      });
    }
    return () => {
      mounted = false;
    };
  }, [activeTab, search]);

  useEffect(() => {
    referenceHandbookService.listRedox().then((rows) => {
      if (rows.length > 0) setRedoxRows(rows);
    });
  }, []);

  useEffect(() => {
    let mounted = true;
    referenceHandbookService.pairRedoxCell(cathodeId, anodeId).then((res) => {
      if (mounted) setCellResult(res);
    });
    return () => {
      mounted = false;
    };
  }, [cathodeId, anodeId]);

  return (
    <div className="bg-surface-container-low rounded-2xl border border-outline-variant/50 p-6 shadow-xs space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant/50 pb-4">
        <div>
          <h2 className="text-title-lg font-title-lg text-on-surface flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            Physical Chemistry Reference Handbook & Galvanic Cell Pairer
          </h2>
          <p className="text-body-sm text-on-surface-variant">
            Curated aqueous pKa constants, 298 K SHE half-cell reduction potentials, standard formation tables, and NMR/HPLC solvent constants.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter formula, species, or buffer..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-surface-container border border-outline-variant/60 text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setActiveTab('pka')}
          className={`px-3.5 py-2 rounded-xl text-label-md flex items-center gap-1.5 transition-colors ${
            activeTab === 'pka'
              ? 'bg-primary text-on-primary shadow-xs'
              : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <FlaskConical className="w-4 h-4" /> Aqueous pKa Table
        </button>
        <button
          onClick={() => setActiveTab('redox')}
          className={`px-3.5 py-2 rounded-xl text-label-md flex items-center gap-1.5 transition-colors ${
            activeTab === 'redox'
              ? 'bg-primary text-on-primary shadow-xs'
              : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Zap className="w-4 h-4" /> SHE Redox & Cell Pairer
        </button>
        <button
          onClick={() => setActiveTab('thermochem')}
          className={`px-3.5 py-2 rounded-xl text-label-md flex items-center gap-1.5 transition-colors ${
            activeTab === 'thermochem'
              ? 'bg-primary text-on-primary shadow-xs'
              : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Thermometer className="w-4 h-4" /> Standard Thermochem (298 K)
        </button>
        <button
          onClick={() => setActiveTab('solvents')}
          className={`px-3.5 py-2 rounded-xl text-label-md flex items-center gap-1.5 transition-colors ${
            activeTab === 'solvents'
              ? 'bg-primary text-on-primary shadow-xs'
              : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Droplets className="w-4 h-4" /> NMR & HPLC Solvents
        </button>
      </div>

      {/* Interactive Galvanic Cell Pairer (visible on redox tab) */}
      {activeTab === 'redox' && (
        <div className="rounded-xl border border-primary/25 bg-primary/5 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-title-sm font-title-sm text-on-surface">
                Interactive Galvanic Cell Pairer (Cathode vs. Anode)
              </h3>
              <p className="text-body-xs text-on-surface-variant">
                Computes balanced electron LCM, E°cell = E°cathode - E°anode, and ΔG° = -nFE°cell.
              </p>
            </div>
            {cellResult && (
              <span
                className={`px-3 py-1 rounded-full text-label-sm font-medium ${
                  cellResult.spontaneous
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                }`}
              >
                {cellResult.spontaneous ? 'Spontaneous Voltaic Cell' : 'Non-Spontaneous (Electrolytic)'}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-label-sm text-on-surface-variant">Cathode (Reduction Half-Cell)</span>
              <select
                value={cathodeId}
                onChange={(e) => setCathodeId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-surface-container border border-outline-variant/60 text-body-sm text-on-surface"
              >
                {redoxRows.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.halfReaction} ({r.e0Volts >= 0 ? `+${r.e0Volts.toFixed(2)}` : r.e0Volts.toFixed(2)} V)
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-label-sm text-on-surface-variant">Anode (Oxidation Half-Cell)</span>
              <select
                value={anodeId}
                onChange={(e) => setAnodeId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-surface-container border border-outline-variant/60 text-body-sm text-on-surface"
              >
                {redoxRows.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.halfReaction} ({r.e0Volts >= 0 ? `+${r.e0Volts.toFixed(2)}` : r.e0Volts.toFixed(2)} V)
                  </option>
                ))}
              </select>
            </label>
          </div>

          {cellResult && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <div className="bg-surface-container-low rounded-lg p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">E°cell</div>
                <div className="text-title-md font-mono text-primary">
                  {cellResult.e0CellVolts >= 0 ? `+${cellResult.e0CellVolts.toFixed(3)}` : cellResult.e0CellVolts.toFixed(3)} V
                </div>
              </div>
              <div className="bg-surface-container-low rounded-lg p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Balanced e- (LCM)</div>
                <div className="text-title-md font-mono text-on-surface">{cellResult.balancedElectronsN} e-</div>
              </div>
              <div className="bg-surface-container-low rounded-lg p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">ΔG° (298 K)</div>
                <div className="text-title-md font-mono text-on-surface">{cellResult.deltaG0KjMol} kJ/mol</div>
              </div>
              <div className="bg-surface-container-low rounded-lg p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Line Notation</div>
                <div className="text-body-xs font-mono text-on-surface truncate" title={cellResult.cellNotation}>
                  {cellResult.cellNotation}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Data Table Viewport */}
      <div className="overflow-x-auto rounded-xl border border-outline-variant/50 bg-surface-container">
        {activeTab === 'pka' && (
          <table className="w-full text-left border-collapse text-body-sm">
            <thead>
              <tr className="border-b border-outline-variant/50 bg-surface-container-high text-label-sm text-on-surface-variant">
                <th className="py-2.5 px-3">Acid</th>
                <th className="py-2.5 px-3">Formula</th>
                <th className="py-2.5 px-3">Conjugate Base</th>
                <th className="py-2.5 px-3">pKa</th>
                <th className="py-2.5 px-3">Class</th>
              </tr>
            </thead>
            <tbody>
              {pkaRows.map((row) => (
                <tr key={row.id} className="border-b border-outline-variant/30 hover:bg-surface-container-low">
                  <td className="py-2 px-3 font-medium text-on-surface">{row.name}</td>
                  <td className="py-2 px-3 font-mono text-primary">{row.acidFormula}</td>
                  <td className="py-2 px-3 font-mono text-on-surface-variant">{row.conjugateBase}</td>
                  <td className="py-2 px-3 font-mono font-semibold text-on-surface">{row.pka.toFixed(2)}</td>
                  <td className="py-2 px-3 text-on-surface-variant">{row.category}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === 'redox' && (
          <table className="w-full text-left border-collapse text-body-sm">
            <thead>
              <tr className="border-b border-outline-variant/50 bg-surface-container-high text-label-sm text-on-surface-variant">
                <th className="py-2.5 px-3">Reduction Half-Reaction</th>
                <th className="py-2.5 px-3">n (e-)</th>
                <th className="py-2.5 px-3">E° vs SHE (V)</th>
              </tr>
            </thead>
            <tbody>
              {redoxRows.map((row) => (
                <tr key={row.id} className="border-b border-outline-variant/30 hover:bg-surface-container-low">
                  <td className="py-2 px-3 font-mono text-on-surface">{row.halfReaction}</td>
                  <td className="py-2 px-3 font-mono text-on-surface-variant">{row.electronsN}</td>
                  <td className="py-2 px-3 font-mono font-semibold text-primary">
                    {row.e0Volts >= 0 ? `+${row.e0Volts.toFixed(2)}` : row.e0Volts.toFixed(2)} V
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === 'thermochem' && (
          <table className="w-full text-left border-collapse text-body-sm">
            <thead>
              <tr className="border-b border-outline-variant/50 bg-surface-container-high text-label-sm text-on-surface-variant">
                <th className="py-2.5 px-3">Species</th>
                <th className="py-2.5 px-3">Formula</th>
                <th className="py-2.5 px-3">ΔHf° (kJ/mol)</th>
                <th className="py-2.5 px-3">ΔGf° (kJ/mol)</th>
                <th className="py-2.5 px-3">S° (J/mol·K)</th>
                <th className="py-2.5 px-3">Cp (J/mol·K)</th>
              </tr>
            </thead>
            <tbody>
              {thermoRows.map((row) => (
                <tr key={row.id} className="border-b border-outline-variant/30 hover:bg-surface-container-low">
                  <td className="py-2 px-3 font-medium text-on-surface">{row.name}</td>
                  <td className="py-2 px-3 font-mono text-primary">{row.formula}</td>
                  <td className="py-2 px-3 font-mono">{row.deltaHfKj.toFixed(1)}</td>
                  <td className="py-2 px-3 font-mono">{row.deltaGfKj.toFixed(1)}</td>
                  <td className="py-2 px-3 font-mono">{row.s0JMolK.toFixed(1)}</td>
                  <td className="py-2 px-3 font-mono">{row.cpJMolK.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === 'solvents' && (
          <table className="w-full text-left border-collapse text-body-sm">
            <thead>
              <tr className="border-b border-outline-variant/50 bg-surface-container-high text-label-sm text-on-surface-variant">
                <th className="py-2.5 px-3">Solvent</th>
                <th className="py-2.5 px-3">Formula</th>
                <th className="py-2.5 px-3">bp (°C)</th>
                <th className="py-2.5 px-3">ε</th>
                <th className="py-2.5 px-3">UV Cutoff (nm)</th>
                <th className="py-2.5 px-3">1H Residual (ppm)</th>
                <th className="py-2.5 px-3">13C Shift (ppm)</th>
              </tr>
            </thead>
            <tbody>
              {solventRows.map((row) => (
                <tr key={row.id} className="border-b border-outline-variant/30 hover:bg-surface-container-low">
                  <td className="py-2 px-3 font-medium text-on-surface">{row.name}</td>
                  <td className="py-2 px-3 font-mono text-primary">{row.formula}</td>
                  <td className="py-2 px-3 font-mono">{row.bpC.toFixed(1)}</td>
                  <td className="py-2 px-3 font-mono">{row.dielectric.toFixed(2)}</td>
                  <td className="py-2 px-3 font-mono">{row.uvCutoffNm}</td>
                  <td className="py-2 px-3 font-mono">{row.nmr1hResidualPpm.toFixed(2)}</td>
                  <td className="py-2 px-3 font-mono text-on-surface-variant">{row.nmr13cPpm}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
