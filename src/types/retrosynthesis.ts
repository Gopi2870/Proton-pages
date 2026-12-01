export interface DisconnectionTransform {
  id: string;
  name: string;
  category: string;
  targetMotif: string;
  donorSynthon: string;
  acceptorSynthon: string;
  reagents: string;
  stereoselectivity: string;
  typicalYieldPct: number;
}

export interface ProtectingGroupEntry {
  id: string;
  name: string;
  protects: string;
  installReagents: string;
  deprotectReagents: string;
  stableStrongAcid: boolean;
  stableStrongBase: boolean;
  stableGrignard: boolean;
  stableLah: boolean;
  stablePdH2: boolean;
  stableFluoride: boolean;
}

export interface SynthesisStep {
  stepNumber: number;
  reactionName: string;
  forwardSubstrates: string;
  product: string;
  reagents: string;
  yieldPct: number;
}

export interface SynthesisTargetSummary {
  id: string;
  name: string;
  formula: string;
  targetMw: number;
  difficulty: string;
  stepCount: number;
  overallYieldPct: number;
  atomEconomyPct: number;
}

export interface SynthesisTargetDetail extends SynthesisTargetSummary {
  startingFeedstockMw: number;
  description: string;
  steps: SynthesisStep[];
}

export interface ProtectingGroupCheckResult {
  protectingGroup: ProtectingGroupEntry;
  compatible: boolean;
  failedConditions: string[];
  recommendedOrthogonalIds: string[];
  summary: string;
}
