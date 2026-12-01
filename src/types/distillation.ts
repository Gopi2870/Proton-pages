export interface BinaryColumnPreset {
  id: string;
  name: string;
  lightKeyId: string;
  heavyKeyId: string;
  margulesA12: number;
  margulesA21: number;
  defaultZf: number;
  defaultXd: number;
  defaultXw: number;
  defaultRefluxRatio: number;
}

export interface VlePoint {
  xLiquid: number;
  yVapor: number;
  tempC: number;
  alphaRelative: number;
}

export interface McCabePoint {
  x: number;
  y: number;
}

export interface DistillationDesignResult {
  presetId: string;
  mixtureName: string;
  lightKeyName: string;
  heavyKeyName: string;
  pressureMmhg: number;
  avgRelativeVolatility: number;
  rMinPinch: number;
  actualRefluxRatio: number;
  theoreticalStages: number;
  actualStagesMurphree: number;
  optimalFeedStage: number;
  distillateFractionDOverF: number;
  vleCurve: VlePoint[];
  stageStaircase: McCabePoint[];
  rectifyingLine: McCabePoint[];
  strippingLine: McCabePoint[];
  qIntersection: McCabePoint;
}
