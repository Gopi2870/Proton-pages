export type HazardSeverity = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';

export interface NfpaDiamond {
  health: number;
  flammability: number;
  instability: number;
  special?: string | null;
}

export interface ReagentSafetyProfile {
  id: string;
  name: string;
  formula: string;
  casNumber: string;
  compatibilityGroup: string;
  ghsPictograms: string[];
  signalWord: string;
  nfpa: NfpaDiamond;
  flashPointC?: number | null;
  storageCabinet: string;
  ppeRequired: string[];
  engineeringControls: string;
  spillProtocol: string;
  peroxideFormer: boolean;
  waterReactive: boolean;
}

export interface HazardInteractionWarning {
  reagentA: string;
  reagentB: string;
  severity: HazardSeverity;
  reactionClass: string;
  toxicByproducts: string[];
  mechanismSummary: string;
  mitigation: string;
}

export interface StorageSegregationGroup {
  cabinet: string;
  reagentNames: string[];
}

export interface SafetyCompatibilityAudit {
  selectedReagents: ReagentSafetyProfile[];
  overallRiskLevel: HazardSeverity;
  safeToMixOnBench: boolean;
  warnings: HazardInteractionWarning[];
  requiredPpe: string[];
  ventilationRequirement: string;
  storageSegregation: StorageSegregationGroup[];
  safetyDisclaimer: string;
}
