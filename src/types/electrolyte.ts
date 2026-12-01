export type ActivityModelType = 'limiting_dh' | 'extended_dh' | 'davies';

export interface ElectrolyteSaltSpec {
  id: string;
  formula: string;
  name: string;
  cationId: string;
  nuCation: number;
  anionId: string;
  nuAnion: number;
  isStrong: boolean;
  kaWeak: number | null;
  kohlrauschSlope: number;
}

export interface SolutionSaltInput {
  saltId: string;
  molarityM: number;
}

export interface IonActivityResult {
  ionId: string;
  symbol: string;
  chargeZ: number;
  concentrationM: number;
  gamma: number;
  activityM: number;
}

export interface ConductivityCurvePoint {
  cMolL: number;
  sqrtC: number;
  lambdaM: number;
}

export interface ElectrolyteAnalysisResult {
  temperatureK: number;
  dielectricConstantWater: number;
  debyeHuckelA: number;
  debyeHuckelB: number;
  ionicStrengthM: number;
  modelUsed: ActivityModelType;
  ions: IonActivityResult[];
  meanIonicGammaPrimary: number;
  specificConductivityMsCm: number;
  molarConductivityCurve: ConductivityCurvePoint[];
}
