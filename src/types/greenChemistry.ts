export interface GreenSolventProfile {
  id: string;
  name: string;
  formula: string;
  bpC: number;
  safetyScore: number;
  healthScore: number;
  envScore: number;
  tier: string;
  greenerReplacement: string;
}

export interface GreenProcessBenchmark {
  id: string;
  name: string;
  productMassKg: number;
  reactantsMassKg: number;
  stoichReactantsMwSum: number;
  productMw: number;
  solventId: string;
  solventMassKg: number;
  solventRecoveryFraction: number;
  aqueousWasteKg: number;
}

export interface GreenMetricsResult {
  solvent: GreenSolventProfile;
  atomEconomyPct: number;
  reactionMassEfficiencyPct: number;
  eFactorNet: number;
  eFactorNoRecovery: number;
  processMassIntensityPmi: number;
  unrecoveredSolventKg: number;
  industrySectorBenchmark: string;
  sustainabilityRating: string;
  recommendations: string[];
}
