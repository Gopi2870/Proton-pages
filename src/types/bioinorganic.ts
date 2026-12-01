export type OxygenCarrierType = 'hemoglobin' | 'myoglobin';
export type InhibitionMode = 'none' | 'competitive' | 'uncompetitive' | 'noncompetitive';

export interface MetalloenzymeProfile {
  id: string;
  name: string;
  metalCofactor: string;
  oxidationStates: string;
  coordinationGeometry: string;
  keyLigands: string[];
  biologicalReaction: string;
  spinAndSpectroscopyNote: string;
}

export interface OxygenBindingResult {
  carrier: OxygenCarrierType;
  hillCoefficientN: number;
  p50Mmhg: number;
  lungSaturationPct: number;
  restingTissueSaturationPct: number;
  activeMuscleSaturationPct: number;
  o2DeliveryEfficiencyPct: number;
  curve: Array<{ po2Mmhg: number; fractionalSaturationY: number }>;
  bohrShiftExplanation: string;
  simulationNote: string;
}

export interface EnzymeKineticsResult {
  inhibitionMode: InhibitionMode;
  apparentVmaxUmMin: number;
  apparentKmMm: number;
  alphaFactor: number;
  alphaPrimeFactor: number;
  kineticSignature: string;
  curve: Array<{ substrateMm: number; velocityUmMin: number; uninhibitedVelocityUmMin: number }>;
  simulationNote: string;
}
