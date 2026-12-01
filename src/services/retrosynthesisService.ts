import { apiClient, FORCE_MOCKS } from './api';
import {
  DisconnectionTransform,
  ProtectingGroupCheckResult,
  ProtectingGroupEntry,
  SynthesisTargetDetail,
  SynthesisTargetSummary,
} from '../types/retrosynthesis';

const FALLBACK_PG: ProtectingGroupEntry = {
  id: 'pg-tbs',
  name: 'TBS (tert-Butyldimethylsilyl Ether)',
  protects: 'Alcohol (-OH)',
  installReagents: 'TBSCl, Imidazole, DMF',
  deprotectReagents: 'TBAF in THF',
  stableStrongAcid: false,
  stableStrongBase: true,
  stableGrignard: true,
  stableLah: true,
  stablePdH2: true,
  stableFluoride: false,
};

const FALLBACK_TARGET: SynthesisTargetDetail = {
  id: 'target-ibuprofen-bhc',
  name: 'Ibuprofen (BHC Green 3-Step Synthesis)',
  formula: 'C13H18O2',
  targetMw: 206.28,
  startingFeedstockMw: 240.32,
  difficulty: 'Intermediate',
  description: '3-step green catalytic synthesis replacing stoichiometric routes.',
  stepCount: 3,
  overallYieldPct: 90.29,
  atomEconomyPct: 85.84,
  steps: [
    {
      stepNumber: 1,
      reactionName: 'Friedel-Crafts Acylation',
      forwardSubstrates: 'Isobutylbenzene + Acetic Anhydride',
      product: '4-Isobutylacetophenone',
      reagents: 'HF catalyst',
      yieldPct: 95,
    },
  ],
};

function mapPg(p: any): ProtectingGroupEntry {
  return {
    id: p.id,
    name: p.name,
    protects: p.protects,
    installReagents: p.install_reagents ?? p.installReagents,
    deprotectReagents: p.deprotect_reagents ?? p.deprotectReagents,
    stableStrongAcid: Boolean(p.stable_strong_acid ?? p.stableStrongAcid),
    stableStrongBase: Boolean(p.stable_strong_base ?? p.stableStrongBase),
    stableGrignard: Boolean(p.stable_grignard ?? p.stableGrignard),
    stableLah: Boolean(p.stable_lah ?? p.stableLah),
    stablePdH2: Boolean(p.stable_pd_h2 ?? p.stablePdH2),
    stableFluoride: Boolean(p.stable_fluoride ?? p.stableFluoride),
  };
}

export const retrosynthesisService = {
  async listTransforms(category?: string): Promise<DisconnectionTransform[]> {
    const query = category ? `?category=${encodeURIComponent(category)}` : '';
    const res = await apiClient.get<any[]>(`/chemistry/retrosynthesis/transforms${query}`, []);
    return (res.data || []).map((t) => ({
      id: t.id,
      name: t.name,
      category: t.category,
      targetMotif: t.target_motif ?? t.targetMotif,
      donorSynthon: t.donor_synthon ?? t.donorSynthon,
      acceptorSynthon: t.acceptor_synthon ?? t.acceptorSynthon,
      reagents: t.reagents,
      stereoselectivity: t.stereoselectivity,
      typicalYieldPct: t.typical_yield_pct ?? t.typicalYieldPct,
    }));
  },

  async listProtectingGroups(): Promise<ProtectingGroupEntry[]> {
    if (FORCE_MOCKS) return [FALLBACK_PG];
    const res = await apiClient.get<any[]>('/chemistry/retrosynthesis/protecting-groups', [FALLBACK_PG]);
    return (res.data || []).map(mapPg);
  },

  async listTargets(search?: string): Promise<SynthesisTargetSummary[]> {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    const res = await apiClient.get<any[]>(`/chemistry/retrosynthesis/targets${query}`, [FALLBACK_TARGET]);
    return (res.data || []).map((t) => ({
      id: t.id,
      name: t.name,
      formula: t.formula,
      targetMw: t.target_mw ?? t.targetMw,
      difficulty: t.difficulty,
      stepCount: t.step_count ?? t.stepCount,
      overallYieldPct: t.overall_yield_pct ?? t.overallYieldPct,
      atomEconomyPct: t.atom_economy_pct ?? t.atomEconomyPct,
    }));
  },

  async getTargetDetail(targetId: string): Promise<SynthesisTargetDetail> {
    if (FORCE_MOCKS) return FALLBACK_TARGET;
    const res = await apiClient.get<any>(
      `/chemistry/retrosynthesis/targets/${encodeURIComponent(targetId)}`,
      FALLBACK_TARGET
    );
    const d = res.data;
    return {
      id: d.id,
      name: d.name,
      formula: d.formula,
      targetMw: d.target_mw ?? d.targetMw,
      startingFeedstockMw: d.starting_feedstock_mw ?? d.startingFeedstockMw,
      difficulty: d.difficulty,
      description: d.description,
      stepCount: d.step_count ?? d.stepCount,
      overallYieldPct: d.overall_yield_pct ?? d.overallYieldPct,
      atomEconomyPct: d.atom_economy_pct ?? d.atomEconomyPct,
      steps: (d.steps || []).map((s: any) => ({
        stepNumber: s.step_number ?? s.stepNumber,
        reactionName: s.reaction_name ?? s.reactionName,
        forwardSubstrates: s.forward_substrates ?? s.forwardSubstrates,
        product: s.product,
        reagents: s.reagents,
        yieldPct: s.yield_pct ?? s.yieldPct,
      })),
    };
  },

  async checkProtectingGroup(
    protectingGroupId: string,
    plannedConditions: string[]
  ): Promise<ProtectingGroupCheckResult> {
    const fallback = {
      protecting_group: FALLBACK_PG,
      compatible: true,
      failed_conditions: [],
      recommended_orthogonal_ids: [],
      summary: 'Compatible under selected conditions.',
    };
    const res = await apiClient.post<any, any>(
      '/chemistry/retrosynthesis/protecting-groups/check',
      { protecting_group_id: protectingGroupId, planned_conditions: plannedConditions },
      fallback
    );
    const d = res.data;
    return {
      protectingGroup: mapPg(d.protecting_group ?? d.protectingGroup),
      compatible: Boolean(d.compatible),
      failedConditions: d.failed_conditions ?? d.failedConditions ?? [],
      recommendedOrthogonalIds: d.recommended_orthogonal_ids ?? d.recommendedOrthogonalIds ?? [],
      summary: d.summary,
    };
  },
};
