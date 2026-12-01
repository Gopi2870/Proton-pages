import React, { useEffect, useState } from 'react';
import { GitBranch, ShieldCheck, ShieldAlert, Layers, FlaskConical } from 'lucide-react';
import { retrosynthesisService } from '../../../services/retrosynthesisService';
import {
  DisconnectionTransform,
  ProtectingGroupCheckResult,
  ProtectingGroupEntry,
  SynthesisTargetDetail,
  SynthesisTargetSummary,
} from '../../../types/retrosynthesis';

const REAGENT_CONDITIONS = [
  { id: 'strong_acid', label: 'Strong Acid (HCl / TFA)' },
  { id: 'strong_base', label: 'Strong Base (NaOH / LDA)' },
  { id: 'grignard', label: 'Grignard (RMgBr)' },
  { id: 'lah', label: 'Hydride Reduction (LiAlH4)' },
  { id: 'pd_h2', label: 'Hydrogenolysis (H2 / Pd-C)' },
  { id: 'fluoride', label: 'Fluoride (TBAF)' },
];

export const RetrosynthesisWorkstation: React.FC = () => {
  const [subTab, setSubTab] = useState<'targets' | 'transforms' | 'pg'>('targets');
  const [targets, setTargets] = useState<SynthesisTargetSummary[]>([]);
  const [activeTargetId, setActiveTargetId] = useState('target-ibuprofen-bhc');
  const [detail, setDetail] = useState<SynthesisTargetDetail | null>(null);
  const [transforms, setTransforms] = useState<DisconnectionTransform[]>([]);
  const [protectingGroups, setProtectingGroups] = useState<ProtectingGroupEntry[]>([]);

  const [selectedPgId, setSelectedPgId] = useState('pg-tbs');
  const [selectedConds, setSelectedConds] = useState<string[]>(['strong_base', 'grignard']);
  const [pgCheck, setPgCheck] = useState<ProtectingGroupCheckResult | null>(null);

  useEffect(() => {
    retrosynthesisService.listTargets().then(setTargets);
    retrosynthesisService.listTransforms().then(setTransforms);
    retrosynthesisService.listProtectingGroups().then(setProtectingGroups);
  }, []);

  useEffect(() => {
    let mounted = true;
    retrosynthesisService.getTargetDetail(activeTargetId).then((d) => {
      if (mounted) setDetail(d);
    });
    return () => {
      mounted = false;
    };
  }, [activeTargetId]);

  useEffect(() => {
    let mounted = true;
    retrosynthesisService.checkProtectingGroup(selectedPgId, selectedConds).then((res) => {
      if (mounted) setPgCheck(res);
    });
    return () => {
      mounted = false;
    };
  }, [selectedPgId, selectedConds]);

  const toggleCondition = (condId: string) => {
    setSelectedConds((prev) =>
      prev.includes(condId) ? prev.filter((c) => c !== condId) : [...prev, condId]
    );
  };

  return (
    <div className="bg-surface-container-low rounded-2xl border border-outline-variant/50 p-6 shadow-xs space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant/50 pb-4">
        <div>
          <h2 className="text-title-lg font-title-lg text-on-surface flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-primary" />
            Organic Retrosynthesis & Protecting Group Orthogonality Planner
          </h2>
          <p className="text-body-sm text-on-surface-variant">
            Multi-step Corey synthon routes, green atom-economy metrics, named C-C disconnections, and protecting-group reagent compatibility audits.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setSubTab('targets')}
            className={`px-3.5 py-2 rounded-xl text-label-md transition-colors ${
              subTab === 'targets'
                ? 'bg-primary text-on-primary shadow-xs'
                : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Target Synthesis Trees
          </button>
          <button
            onClick={() => setSubTab('pg')}
            className={`px-3.5 py-2 rounded-xl text-label-md transition-colors ${
              subTab === 'pg'
                ? 'bg-primary text-on-primary shadow-xs'
                : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Protecting Group Auditor
          </button>
          <button
            onClick={() => setSubTab('transforms')}
            className={`px-3.5 py-2 rounded-xl text-label-md transition-colors ${
              subTab === 'transforms'
                ? 'bg-primary text-on-primary shadow-xs'
                : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Synthon Library
          </button>
        </div>
      </div>

      {subTab === 'targets' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-2.5">
            <h3 className="text-label-md text-on-surface-variant uppercase tracking-wider">
              Benchmark Pharmaceutical & Target Molecules
            </h3>
            {targets.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTargetId(t.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition-colors ${
                  activeTargetId === t.id
                    ? 'border-primary bg-primary/10'
                    : 'border-outline-variant/50 bg-surface-container hover:bg-surface-container-high'
                }`}
              >
                <div className="flex justify-between items-start gap-2">
                  <span className="text-title-sm font-medium text-on-surface">{t.name}</span>
                  <span className="text-label-xs px-2 py-0.5 rounded-md bg-surface-container-highest font-mono">
                    {t.formula}
                  </span>
                </div>
                <div className="mt-1.5 flex gap-3 text-body-xs text-on-surface-variant">
                  <span>{t.stepCount} steps</span>
                  <span>Overall Yield: {t.overallYieldPct}%</span>
                  <span>AE: {t.atomEconomyPct}%</span>
                </div>
              </button>
            ))}
          </div>

          {detail && (
            <div className="lg:col-span-2 space-y-4 bg-surface-container rounded-xl p-5 border border-outline-variant/50">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="text-title-md font-title-md text-on-surface">{detail.name}</h3>
                  <p className="text-body-sm text-on-surface-variant mt-1">{detail.description}</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-primary/15 text-primary text-label-sm">
                  {detail.difficulty}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="bg-surface-container-low rounded-lg p-3 border border-outline-variant/40">
                  <div className="text-label-xs text-on-surface-variant">Cumulative Yield</div>
                  <div className="text-title-md font-mono text-primary">{detail.overallYieldPct}%</div>
                </div>
                <div className="bg-surface-container-low rounded-lg p-3 border border-outline-variant/40">
                  <div className="text-label-xs text-on-surface-variant">Atom Economy</div>
                  <div className="text-title-md font-mono text-emerald-600 dark:text-emerald-400">
                    {detail.atomEconomyPct}%
                  </div>
                </div>
                <div className="bg-surface-container-low rounded-lg p-3 border border-outline-variant/40">
                  <div className="text-label-xs text-on-surface-variant">Target MW</div>
                  <div className="text-title-md font-mono">{detail.targetMw} g/mol</div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-label-md text-on-surface-variant flex items-center gap-1.5">
                  <FlaskConical className="w-4 h-4 text-primary" /> Forward Synthetic Sequence
                </h4>
                {detail.steps.map((s) => (
                  <div
                    key={s.stepNumber}
                    className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-label-md font-semibold text-on-surface">
                        Step {s.stepNumber}: {s.reactionName}
                      </div>
                      <div className="text-body-xs text-on-surface-variant mt-0.5">
                        {s.forwardSubstrates} {'->'} <span className="text-primary font-medium">{s.product}</span>
                      </div>
                      <div className="text-body-xs font-mono text-on-surface-variant mt-1">
                        Reagents: {s.reagents}
                      </div>
                    </div>
                    <span className="shrink-0 px-2.5 py-1 rounded-lg bg-surface-container text-label-sm font-mono">
                      Yield {s.yieldPct}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {subTab === 'pg' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4 bg-surface-container rounded-xl p-5 border border-outline-variant/50">
            <label className="block space-y-1.5">
              <span className="text-label-md text-on-surface">Select Protecting Group</span>
              <select
                value={selectedPgId}
                onChange={(e) => setSelectedPgId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/60 text-body-sm text-on-surface"
              >
                {protectingGroups.map((pg) => (
                  <option key={pg.id} value={pg.id}>
                    {pg.name} — {pg.protects}
                  </option>
                ))}
              </select>
            </label>

            <div className="space-y-2">
              <span className="text-label-md text-on-surface block">
                Downstream Synthetic Conditions in Proposed Route
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {REAGENT_CONDITIONS.map((c) => {
                  const active = selectedConds.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      onClick={() => toggleCondition(c.id)}
                      className={`px-3 py-2 rounded-xl border text-left text-body-xs transition-colors ${
                        active
                          ? 'border-primary bg-primary/10 text-on-surface font-medium'
                          : 'border-outline-variant/50 bg-surface-container-low text-on-surface-variant'
                      }`}
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {pgCheck && (
            <div className="bg-surface-container rounded-xl p-5 border border-outline-variant/50 space-y-4">
              <div className="flex items-center gap-3">
                {pgCheck.compatible ? (
                  <ShieldCheck className="w-7 h-7 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <ShieldAlert className="w-7 h-7 text-rose-600 dark:text-rose-400 shrink-0" />
                )}
                <div>
                  <h3 className="text-title-sm font-semibold text-on-surface">
                    {pgCheck.compatible ? 'Orthogonal & Stable' : 'Protecting Group Cleavage Risk'}
                  </h3>
                  <p className="text-body-sm text-on-surface-variant">{pgCheck.summary}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 text-body-xs bg-surface-container-low rounded-lg p-3.5 border border-outline-variant/40">
                <div>
                  <span className="text-on-surface-variant">Install: </span>
                  <span className="font-mono text-on-surface">{pgCheck.protectingGroup.installReagents}</span>
                </div>
                <div>
                  <span className="text-on-surface-variant">Deprotect: </span>
                  <span className="font-mono text-primary">{pgCheck.protectingGroup.deprotectReagents}</span>
                </div>
                {pgCheck.recommendedOrthogonalIds.length > 0 && (
                  <div>
                    <span className="text-on-surface-variant">Orthogonal Alternatives: </span>
                    <span className="font-mono text-emerald-600 dark:text-emerald-400">
                      {pgCheck.recommendedOrthogonalIds.join(', ')}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {subTab === 'transforms' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {transforms.map((tx) => (
            <div
              key={tx.id}
              className="p-4 rounded-xl bg-surface-container border border-outline-variant/50 space-y-2"
            >
              <div className="flex justify-between items-start gap-2">
                <h3 className="text-title-sm font-semibold text-on-surface flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-primary" /> {tx.name}
                </h3>
                <span className="text-label-xs px-2 py-0.5 rounded-md bg-primary/10 text-primary">
                  {tx.typicalYieldPct}% yield
                </span>
              </div>
              <div className="text-body-xs text-on-surface-variant">Target Motif: {tx.targetMotif}</div>
              <div className="grid grid-cols-2 gap-2 text-body-xs bg-surface-container-low p-2.5 rounded-lg">
                <div>
                  <span className="text-on-surface-variant block">Donor Synthon</span>
                  <span className="font-mono text-on-surface">{tx.donorSynthon}</span>
                </div>
                <div>
                  <span className="text-on-surface-variant block">Acceptor Synthon</span>
                  <span className="font-mono text-on-surface">{tx.acceptorSynthon}</span>
                </div>
              </div>
              <div className="text-body-xs font-mono text-on-surface-variant">Reagents: {tx.reagents}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
