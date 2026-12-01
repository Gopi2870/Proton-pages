export interface LigandSpec {
  id: string;
  name: string;
  formula: string;
  ligandClass: string;
  denticity: number;
  neutralElectrons: number;
  ionicElectrons: number;
  ionicCharge: number;
  tolmanConeAngleDeg: number;
  piAcceptorStrength: string;
}

export interface ElectronCountResult {
  formulaDisplay: string;
  metalSymbol: string;
  metalGroup: number;
  formalOxidationState: number;
  dElectronCount: number;
  coordinationNumber: number;
  neutralMethodTotal: number;
  ionicMethodTotal: number;
  totalValenceElectrons: number;
  follows18ElectronRule: boolean;
  electronDeltaFrom18: number;
  stabilityClassification: string;
  predictedGeometry: string;
  averageConeAngleDeg: number;
  stericCrowdingLevel: string;
}

export interface CatalyticCycleStep {
  stepNumber: number;
  elementaryStep: string;
  intermediateFormula: string;
  metalOxidationState: string;
  valenceElectronCount: number;
  activationBarrierKjMol: number;
  isRateDetermining: boolean;
  mechanisticNote: string;
}

export interface CatalyticCycleResult {
  reactionName: string;
  activeCatalystSpecies: string;
  substrateClass: string;
  rateDeterminingStep: string;
  effectiveBarrierKjMol: number;
  turnoverFrequencyPerHour: number;
  turnoverNumberTon: number;
  predictedConversionPercent: number;
  steps: CatalyticCycleStep[];
  kineticTimeProfile: Array<{ timeH: number; conversionPct: number }>;
  simulationNote: string;
}
