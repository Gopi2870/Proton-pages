export interface DiatomicSpec {
  id: string;
  formula: string;
  name: string;
  muAmu: number;
  reAngstrom: number;
  omegaECm1: number;
  omegaEXeCm1: number;
  beCm1: number;
  alphaECm1: number;
  irActive: boolean;
}

export interface VibrationalLevel {
  v: number;
  energyCm1: number;
  deltaGNextCm1: number;
}

export interface RovibLine {
  branch: 'P' | 'R';
  label: string;
  jLower: number;
  wavenumberCm1: number;
  relativeIntensity: number;
}

export interface MorseRovibrationalResult {
  molecule: DiatomicSpec;
  temperatureK: number;
  vUpper: number;
  zeroPointEnergyCm1: number;
  fundamentalNu0Cm1: number;
  overtoneTransitionCm1: number;
  dissociationDeCm1: number;
  dissociationD0KjMol: number;
  morseBetaInvAngstrom: number;
  jMostPopulated: number;
  vibrationalLevels: VibrationalLevel[];
  rovibrationalLines: RovibLine[];
}
