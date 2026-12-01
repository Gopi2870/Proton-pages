import React, { useEffect, useState } from 'react';
import { ShieldAlert, AlertTriangle, CheckCircle2, Flame, FlaskConical } from 'lucide-react';
import { chemicalSafetyService } from '../../../services/chemicalSafetyService';
import {
  NfpaDiamond,
  ReagentSafetyProfile,
  SafetyCompatibilityAudit,
} from '../../../types/chemicalSafety';

const PRESET_SCENARIOS: Array<{ label: string; ids: string[] }> = [
  { label: 'Bleach + HCl Acid', ids: ['naocl-bleach', 'hcl-conc'] },
  { label: 'Bleach + Ammonia', ids: ['naocl-bleach', 'nh4oh-conc'] },
  { label: 'Acid + Sodium Cyanide', ids: ['hcl-conc', 'nacn-solid'] },
  { label: 'Nitric Acid + Ethanol', ids: ['hno3-conc', 'ethanol-abs'] },
  { label: 'Chloroform + Acetone', ids: ['chcl3', 'acetone'] },
  { label: 'Sodium Metal + Water', ids: ['na-metal', 'water-di'] },
];

const NfpaDiamondBadge: React.FC<{ nfpa: NfpaDiamond; label: string }> = ({ nfpa, label }) => (
  <div className="flex flex-col items-center gap-1.5">
    <svg viewBox="0 0 120 120" className="w-24 h-24 shrink-0" role="img" aria-label={`NFPA 704 Diamond for ${label}`}>
      {/* Top: Red Flammability */}
      <polygon points="60,8 88,36 60,64 32,36" fill="#dc2626" stroke="#1e293b" strokeWidth="2" />
      <text x="60" y="42" textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="bold">
        {nfpa.flammability}
      </text>
      {/* Left: Blue Health */}
      <polygon points="32,36 60,64 32,92 4,64" fill="#2563eb" stroke="#1e293b" strokeWidth="2" />
      <text x="32" y="70" textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="bold">
        {nfpa.health}
      </text>
      {/* Right: Yellow Instability */}
      <polygon points="88,36 116,64 88,92 60,64" fill="#eab308" stroke="#1e293b" strokeWidth="2" />
      <text x="88" y="70" textAnchor="middle" fill="#0f172a" fontSize="16" fontWeight="bold">
        {nfpa.instability}
      </text>
      {/* Bottom: White Special */}
      <polygon points="60,64 88,92 60,120 32,92" fill="#f8fafc" stroke="#1e293b" strokeWidth="2" />
      <text x="60" y="96" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="bold">
        {nfpa.special || '—'}
      </text>
    </svg>
    <span className="text-[11px] font-mono text-outline">NFPA 704</span>
  </div>
);

export const ChemicalSafetyWorkstation: React.FC = () => {
  const [reagents, setReagents] = useState<ReagentSafetyProfile[]>([]);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>(['naocl-bleach', 'hcl-conc']);
  const [ambientTempC, setAmbientTempC] = useState(22);
  const [audit, setAudit] = useState<SafetyCompatibilityAudit | null>(null);
  const [activeProfile, setActiveProfile] = useState<ReagentSafetyProfile | null>(null);

  useEffect(() => {
    let mounted = true;
    chemicalSafetyService.listReagents().then((items) => {
      if (!mounted) return;
      setReagents(items);
      if (items.length > 0) setActiveProfile(items[0]);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (selectedIds.length === 0) {
      setAudit(null);
      return;
    }
    let mounted = true;
    chemicalSafetyService.auditCompatibility(selectedIds, ambientTempC, 50).then((res) => {
      if (mounted) setAudit(res);
    });
    return () => {
      mounted = false;
    };
  }, [selectedIds, ambientTempC]);

  const toggleReagent = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 10)
    );
  };

  const filteredReagents = reagents.filter(
    (r) =>
      !search ||
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.formula.toLowerCase().includes(search.toLowerCase()) ||
      r.casNumber.includes(search)
  );

  const severityBadgeColor = (level: string) => {
    if (level === 'CRITICAL') return 'bg-rose-600 text-white';
    if (level === 'HIGH') return 'bg-orange-500 text-white';
    if (level === 'MODERATE') return 'bg-amber-500 text-slate-950';
    return 'bg-emerald-600 text-white';
  };

  return (
    <div className="space-y-4">
      {/* Educational Preset Banner */}
      <div className="bg-surface-container-lowest border border-surface-container-low rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-on-surface flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-500" />
            Chemical Hazard Classification &amp; Compatibility Auditor
          </h2>
          <p className="text-xs text-on-surface-variant">
            Inspect UN GHS / NFPA-704 profiles, run pairwise reactivity checks, and plan segregated storage before dispensing.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PRESET_SCENARIOS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setSelectedIds(preset.ids)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-surface-container-low hover:bg-surface-container text-on-surface border border-surface-container-high transition"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Reagent Selection Bench */}
        <div className="lg:col-span-4 bg-surface-container-lowest border border-surface-container-low rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-on-surface flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4 text-primary" /> Reagent Registry ({reagents.length})
            </h3>
            <span className="text-[11px] font-mono text-primary font-semibold">
              {selectedIds.length} Selected
            </span>
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by reagent, formula, CAS..."
            className="w-full px-3 py-1.5 rounded-lg bg-surface-container-low border border-surface-container text-xs text-on-surface"
          />

          <div className="flex items-center justify-between text-xs bg-surface-container-low p-2 rounded-lg">
            <span className="text-on-surface-variant">Ambient Temp (°C):</span>
            <input
              type="number"
              min={-20}
              max={100}
              value={ambientTempC}
              onChange={(e) => setAmbientTempC(Number(e.target.value))}
              className="w-20 px-2 py-1 rounded bg-surface-container-lowest border border-surface-container-high text-right font-mono"
            />
          </div>

          <div className="max-h-96 overflow-y-auto space-y-1.5 pr-1">
            {filteredReagents.map((r) => {
              const checked = selectedIds.includes(r.id);
              return (
                <div
                  key={r.id}
                  onClick={() => setActiveProfile(r)}
                  className={`p-2.5 rounded-lg border cursor-pointer flex items-center justify-between gap-2 transition ${
                    checked
                      ? 'bg-primary-fixed/20 border-primary'
                      : 'bg-surface-container-low/50 border-surface-container hover:bg-surface-container-low'
                  }`}
                >
                  <label className="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleReagent(r.id)}
                      onClick={(e) => e.stopPropagation()}
                      className="accent-primary"
                    />
                    <div className="truncate">
                      <div className="text-xs font-semibold text-on-surface truncate">{r.name}</div>
                      <div className="text-[10px] font-mono text-outline">
                        {r.formula} • CAS {r.casNumber} • {r.compatibilityGroup}
                      </div>
                    </div>
                  </label>
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-surface-container text-on-surface">
                    H{r.nfpa.health}/F{r.nfpa.flammability}/R{r.nfpa.instability}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Center + Right: Compatibility Audit & NFPA Detail */}
        <div className="lg:col-span-8 space-y-4">
          {audit && (
            <div className="bg-surface-container-lowest border border-surface-container-low rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {audit.safeToMixOnBench ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-rose-500" />
                  )}
                  <h3 className="text-base font-bold text-on-surface">
                    Pairwise Compatibility Audit
                  </h3>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${severityBadgeColor(audit.overallRiskLevel)}`}>
                  RISK LEVEL: {audit.overallRiskLevel}
                </span>
              </div>

              {audit.warnings.length === 0 ? (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs">
                  No major binary chemical reactivity incompatibilities flagged among the selected reagents under baseline screening. Standard PPE and SDS review still required.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {audit.warnings.map((w, idx) => (
                    <div
                      key={`${w.reagentA}-${w.reagentB}-${idx}`}
                      className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 space-y-1.5 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-on-surface">
                          {w.reagentA} + {w.reagentB} — {w.reactionClass}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${severityBadgeColor(w.severity)}`}>
                          {w.severity}
                        </span>
                      </div>
                      <div className="text-rose-500 font-mono text-[11px] font-semibold">
                        Byproducts / Hazards: {w.toxicByproducts.join(', ')}
                      </div>
                      <p className="text-on-surface-variant">{w.mechanismSummary}</p>
                      <p className="font-semibold text-on-surface">Mitigation: {w.mitigation}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-surface-container-low border border-surface-container space-y-1.5">
                  <div className="font-bold text-on-surface">Required PPE &amp; Engineering Controls</div>
                  <p className="text-primary font-semibold">{audit.ventilationRequirement}</p>
                  <div className="flex flex-wrap gap-1">
                    {audit.requiredPpe.map((p) => (
                      <span key={p} className="px-2 py-0.5 rounded bg-surface-container-lowest border border-surface-container-high text-[11px]">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-surface-container-low border border-surface-container space-y-1.5">
                  <div className="font-bold text-on-surface">Storage Cabinet Segregation</div>
                  {audit.storageSegregation.map((grp) => (
                    <div key={grp.cabinet} className="text-[11px]">
                      <span className="font-semibold text-secondary">{grp.cabinet}:</span>{' '}
                      <span className="text-on-surface-variant">{grp.reagentNames.join(', ')}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-surface-container-low text-[11px] text-outline italic">
                {audit.safetyDisclaimer}
              </div>
            </div>
          )}

          {activeProfile && (
            <div className="bg-surface-container-lowest border border-surface-container-low rounded-xl p-5 flex flex-col sm:flex-row items-start gap-5">
              <NfpaDiamondBadge nfpa={activeProfile.nfpa} label={activeProfile.name} />
              <div className="flex-1 space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-on-surface">{activeProfile.name}</h4>
                    <span className="font-mono text-outline">
                      {activeProfile.formula} • CAS {activeProfile.casNumber} • Signal: {activeProfile.signalWord}
                    </span>
                  </div>
                  {activeProfile.flashPointC !== null && activeProfile.flashPointC !== undefined && (
                    <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-500 font-mono text-[11px] font-semibold flex items-center gap-1">
                      <Flame className="w-3 h-3" /> Flash Point {activeProfile.flashPointC} °C
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {activeProfile.ghsPictograms.map((pic) => (
                    <span key={pic} className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 font-semibold text-[11px]">
                      {pic}
                    </span>
                  ))}
                </div>

                <p className="text-on-surface-variant">
                  <strong className="text-on-surface">Engineering Controls:</strong> {activeProfile.engineeringControls}
                </p>
                <p className="text-on-surface-variant">
                  <strong className="text-on-surface">Spill Protocol:</strong> {activeProfile.spillProtocol}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
