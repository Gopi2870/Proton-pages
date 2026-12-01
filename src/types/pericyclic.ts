export type ActivationMode = 'thermal' | 'photochemical';

export interface FrontierOrbitalLobe {
  atomIndex: number;
  homoCoefficient: number;
  homoPhase: number;
  lumoCoefficient: number;
  lumoPhase: number;
}

export interface PericyclicPreset {
  id: string;
  title: string;
  reactionClass: string;
  piElectrons: number;
  componentAElectrons: number;
  componentBElectrons: number;
  activationMode: ActivationMode;
  substrateExample: string;
  productExample: string;
  stereochemicalOutcome: string;
}

export interface ElectrocyclizationResult {
  piElectrons: number;
  electronSystemClass: string;
  activationMode: ActivationMode;
  frontierOrbitalUsed: string;
  terminalPhaseRelationship: string;
  allowedRotationMode: string;
  predictedRingStereochemistry: string;
  symmetryStatus: string;
  orbitalLobes: FrontierOrbitalLobe[];
  explanation: string;
}

export interface CycloadditionResult {
  notation: string;
  totalElectrons: number;
  electronSystemClass: string;
  activationMode: ActivationMode;
  isSymmetryAllowed: boolean;
  facialSelection: string;
  endoRuleNote: string;
  explanation: string;
}

export interface SigmatropicResult {
  notation: string;
  totalMobileElectrons: number;
  activationMode: ActivationMode;
  allowedPathway: string;
  migratingGroupStereochemistry: string;
  isThermallyAllowedSuprafacial: boolean;
  explanation: string;
}
