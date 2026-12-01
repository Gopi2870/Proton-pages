import React, { useEffect, useState } from 'react';
import { Atom, Cpu, Layers, Plus, Trash2 } from 'lucide-react';
import { organometallicService } from '../../../services/organometallicService';
import {
  CatalyticCycleResult,
  ElectronCountResult,
  LigandSpec,
} from '../../../types/organometallic';

const COMPLEX_PRESETS: Array<{ label: string; metal: string; charge: number; ligands: string[] }> = [
  { label: 'Ferrocene [Fe(Cp)2]', metal: 'Fe', charge: 0, ligands: ['cp', 'cp'] },
  { label: "Vaska's [IrCl(CO)(PPh3)2]", metal: 'Ir', charge: 0, ligands: ['cl', 'co', 'pph3', 'pph3'] },
  { label: 'Pd(PPh3)4', metal: 'Pd', charge: 0, ligands: ['pph3', 'pph3', 'pph3', 'pph3'] },
  { label: "Wilkinson's [RhCl(PPh3)3]", metal: 'Rh', charge: 0, ligands: ['cl', 'pph3', 'pph3', 'pph3'] },
  { label: 'Fe(CO)5', metal: 'Fe', charge: 0, ligands: ['co', 'co', 'co', 'co', 'co'] },
];

export const OrganometallicWorkstation: React.FC = () => {
  const [mode, setMode] = useState<'electron-count' | 'catalysis'>('electron-count');
  const [ligands, setLigands] = useState<LigandSpec[]>([]);

  // Electron Counting state
  const [metal, setMetal] = useState('Pd');
  const [charge, setCharge] = useState(0);
  const [selectedLigands, setSelectedLigands] = useState<string[]>(['pph3', 'pph3', 'pph3', 'pph3']);
  const [ligandToAdd, setLigandToAdd] = useState('pph3');
  const [electronResult, setElectronResult] = useState<ElectronCountResult | null>(null);

  // Catalysis Cycle state
  const [reactionType, setReactionType] = useState('suzuki_miyaura');
  const [catalyticLigand, setCatalyticLigand] = useState('ptbu3');
  const [substrateClass, setSubstrateClass] = useState('aryl_bromide');
  const [temperatureC, setTemperatureC] = useState(80);
  const [loadingMolPct, setLoadingMolPct] = useState(2.0);
  const [timeHours, setTimeHours] = useState(4.0);
  const [cycleResult, setCycleResult] = useState<CatalyticCycleResult | null>(null);

  useEffect(() => {
    organometallicService.listLigands().then((items) => {
      setLigands(items);
      if (items.length > 0) setLigandToAdd(items[0].id);
    });
  }, []);

  useEffect(() => {
    if (selectedLigands.length === 0) return;
    let mounted = true;
    organometallicService.evaluateComplex(metal, charge, selectedLigands).then((res) => {
      if (mounted) setElectronResult(res);
    });
    return () => {
      mounted = false;
    };
  }, [metal, charge, selectedLigands]);

  useEffect(() => {
    let mounted = true;
    organometallicService
      .simulateCatalyticCycle({
        reactionType,
        ligandId: catalyticLigand,
        substrateClass,
        temperatureC,
        catalystLoadingMolPct: loadingMolPct,
        reactionTimeHours: timeHours,
      })
      .then((res) => {
        if (mounted) setCycleResult(res);
      });
    return () => {
      mounted = false;
    };
  }, [reactionType, catalyticLigand, substrateClass, temperatureC, loadingMolPct, timeHours]);

  return (
    <div className="space-y-4">
      <div className="bg-surface-container-lowest border border-surface-container-low rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-on-surface flex items-center gap-2">
            <Atom className="w-5 h-5 text-primary" />
            Organometallic Coordination &amp; Cross-Coupling Catalysis
          </h2>
          <p className="text-xs text-on-surface-variant">
            Evaluate 18-electron valence counts (neutral vs. ionic models), Tolman cone angles, and Eyring cross-coupling cycles.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-lg text-xs">
          <button
            type="button"
            onClick={() => setMode('electron-count')}
            className={`px-3 py-1.5 rounded-md font-semibold transition ${
              mode === 'electron-count' ? 'bg-primary text-on-primary shadow-xs' : 'text-on-surface-variant'
            }`}
          >
            18-Electron Builder
          </button>
          <button
            type="button"
            onClick={() => setMode('catalysis')}
            className={`px-3 py-1.5 rounded-md font-semibold transition ${
              mode === 'catalysis' ? 'bg-primary text-on-primary shadow-xs' : 'text-on-surface-variant'
            }`}
          >
            Catalytic Cycle Kinetics
          </button>
        </div>
      </div>

      {mode === 'electron-count' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-5 bg-surface-container-lowest border border-surface-container-low rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {COMPLEX_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setMetal(p.metal);
                    setCharge(p.charge);
                    setSelectedLigands(p.ligands);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-surface-container text-[11px] font-semibold border border-surface-container-high"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-outline font-semibold mb-1">Transition Metal</label>
                <select
                  value={metal}
                  onChange={(e) => setMetal(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container"
                >
                  {['Cr', 'Mo', 'W', 'Mn', 'Fe', 'Ru', 'Os', 'Co', 'Rh', 'Ir', 'Ni', 'Pd', 'Pt', 'Cu'].map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-outline font-semibold mb-1">Net Charge</label>
                <input
                  type="number"
                  min={-4}
                  max={4}
                  value={charge}
                  onChange={(e) => setCharge(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container font-mono"
                />
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <label className="block text-outline font-semibold">Attach Ligand (L / X / L2X)</label>
              <div className="flex gap-2">
                <select
                  value={ligandToAdd}
                  onChange={(e) => setLigandToAdd(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container"
                >
                  {ligands.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.formula} — {l.name} ({l.ionicElectrons}e ionic, {l.tolmanConeAngleDeg} deg)
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setSelectedLigands((prev) => [...prev, ligandToAdd].slice(0, 10))}
                  className="px-3 py-2 rounded-lg bg-primary text-on-primary font-semibold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>

              <div className="space-y-1.5 pt-2">
                {selectedLigands.map((lid, idx) => {
                  const spec = ligands.find((x) => x.id === lid);
                  return (
                    <div
                      key={`${lid}-${idx}`}
                      className="px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container flex items-center justify-between"
                    >
                      <span>
                        <strong>{spec?.formula || lid}</strong> — {spec?.ligandClass || 'Ligand'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedLigands((prev) =>
                            prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev
                          )
                        }
                        className="text-outline hover:text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-surface-container-lowest border border-surface-container-low rounded-xl p-5 space-y-4">
            {electronResult && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-mono text-outline uppercase">Coordination Complex</div>
                    <h3 className="text-2xl font-bold font-mono text-on-surface">{electronResult.formulaDisplay}</h3>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      electronResult.follows18ElectronRule
                        ? 'bg-emerald-500/15 text-emerald-500'
                        : 'bg-primary/15 text-primary'
                    }`}
                  >
                    {electronResult.totalValenceElectrons} Valence Electrons
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-surface-container-low">
                    <div className="text-outline">Oxidation State</div>
                    <div className="text-base font-bold font-mono">
                      {electronResult.metalSymbol}({electronResult.formalOxidationState})
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-surface-container-low">
                    <div className="text-outline">d-Electron Count</div>
                    <div className="text-base font-bold font-mono">d{electronResult.dElectronCount}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-surface-container-low">
                    <div className="text-outline">Coordination #</div>
                    <div className="text-base font-bold font-mono">CN = {electronResult.coordinationNumber}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-surface-container-low">
                    <div className="text-outline">Mean Cone Angle</div>
                    <div className="text-base font-bold font-mono">{electronResult.averageConeAngleDeg} deg</div>
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-surface-container-low border border-surface-container text-xs space-y-1.5">
                  <div>
                    <strong>Stability Assessment:</strong> {electronResult.stabilityClassification}
                  </div>
                  <div>
                    <strong>Predicted Geometry:</strong> {electronResult.predictedGeometry}
                  </div>
                  <div>
                    <strong>Tolman Steric Profile:</strong> {electronResult.stericCrowdingLevel}
                  </div>
                  <div className="font-mono text-outline">
                    Neutral Method = {electronResult.neutralMethodTotal}e | Ionic Method = {electronResult.ionicMethodTotal}e
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {mode === 'catalysis' && cycleResult && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-4 bg-surface-container-lowest border border-surface-container-low rounded-xl p-4 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-on-surface flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-primary" /> Reaction Conditions
            </h3>

            <div>
              <label className="block text-outline font-semibold mb-1">Catalytic Cycle</label>
              <select
                value={reactionType}
                onChange={(e) => setReactionType(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container"
              >
                <option value="suzuki_miyaura">Suzuki-Miyaura Cross-Coupling (Pd)</option>
                <option value="heck">Mizoroki-Heck Olefination (Pd)</option>
                <option value="buchwald_hartwig">Buchwald-Hartwig Amination (Pd)</option>
                <option value="wilkinson_hydrogenation">Wilkinson Hydrogenation (Rh)</option>
                <option value="grubbs_metathesis">Olefin Metathesis (Ru)</option>
              </select>
            </div>

            <div>
              <label className="block text-outline font-semibold mb-1">Supporting Ligand</label>
              <select
                value={catalyticLigand}
                onChange={(e) => setCatalyticLigand(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container"
              >
                {ligands.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.formula} ({l.tolmanConeAngleDeg} deg)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-outline font-semibold mb-1">Substrate Class</label>
              <select
                value={substrateClass}
                onChange={(e) => setSubstrateClass(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container"
              >
                <option value="aryl_iodide">Aryl Iodide (Ar-I)</option>
                <option value="aryl_bromide">Aryl Bromide (Ar-Br)</option>
                <option value="aryl_chloride">Aryl Chloride (Ar-Cl)</option>
                <option value="unactivated_alkene">Unactivated Alkene</option>
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-outline mb-1">Temp (°C)</label>
                <input
                  type="number"
                  value={temperatureC}
                  min={0}
                  max={200}
                  onChange={(e) => setTemperatureC(Number(e.target.value))}
                  className="w-full px-2 py-1.5 rounded bg-surface-container-low border border-surface-container font-mono"
                />
              </div>
              <div>
                <label className="block text-outline mb-1">Mol % Cat</label>
                <input
                  type="number"
                  step="0.5"
                  min={0.1}
                  max={20}
                  value={loadingMolPct}
                  onChange={(e) => setLoadingMolPct(Number(e.target.value))}
                  className="w-full px-2 py-1.5 rounded bg-surface-container-low border border-surface-container font-mono"
                />
              </div>
              <div>
                <label className="block text-outline mb-1">Time (h)</label>
                <input
                  type="number"
                  min={0.5}
                  max={72}
                  value={timeHours}
                  onChange={(e) => setTimeHours(Number(e.target.value))}
                  className="w-full px-2 py-1.5 rounded bg-surface-container-low border border-surface-container font-mono"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 bg-surface-container-lowest border border-surface-container-low rounded-xl p-5 space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-on-surface">{cycleResult.reactionName}</h3>
                <span className="font-mono text-outline">
                  Resting Catalyst: {cycleResult.activeCatalystSpecies} • RDS: {cycleResult.rateDeterminingStep}
                </span>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-500 font-mono font-bold">
                {cycleResult.predictedConversionPercent}% Sim. Conversion
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-lg bg-surface-container-low">
                <div className="text-outline">Barrier (DeltaG‡)</div>
                <div className="font-bold font-mono text-sm">{cycleResult.effectiveBarrierKjMol} kJ/mol</div>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low">
                <div className="text-outline">TOF (h^-1)</div>
                <div className="font-bold font-mono text-sm">{cycleResult.turnoverFrequencyPerHour}</div>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low">
                <div className="text-outline">Turnover Number</div>
                <div className="font-bold font-mono text-sm">{cycleResult.turnoverNumberTon}</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-bold text-on-surface flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-secondary" /> Elementary Catalytic Cycle Steps
              </div>
              {cycleResult.steps.map((s) => (
                <div
                  key={s.stepNumber}
                  className={`p-3 rounded-lg border ${
                    s.isRateDetermining
                      ? 'bg-amber-500/10 border-amber-500/40'
                      : 'bg-surface-container-low border-surface-container'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
                    <span>
                      Step {s.stepNumber}: {s.elementaryStep}
                    </span>
                    <span className="font-mono">
                      {s.metalOxidationState} • {s.valenceElectronCount}e • {s.activationBarrierKjMol} kJ/mol
                      {s.isRateDetermining ? ' (RDS)' : ''}
                    </span>
                  </div>
                  <div className="font-mono text-[11px] text-primary mt-0.5">{s.intermediateFormula}</div>
                  <p className="text-on-surface-variant mt-1">{s.mechanisticNote}</p>
                </div>
              ))}
            </div>

            <div className="p-2.5 rounded-lg bg-surface-container-low text-[11px] text-outline italic">
              {cycleResult.simulationNote}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
