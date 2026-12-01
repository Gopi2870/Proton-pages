export interface ReactorPresetSpec {
  id: string;
  name: string;
  equation: string;
  reactionOrder: number;
  aPreexp: number;
  eaKjMol: number;
  defaultTempK: number;
  defaultCa0MolL: number;
  defaultV0LS: number;
  deltaHRxnKjMol: number;
  cpMixJMolK: number;
}

export interface LevenspielPoint {
  conversionX: number;
  rateMolLS: number;
  fa0OverRateL: number;
}

export interface ReactorDesignResult {
  presetId: string;
  reactionName: string;
  equation: string;
  reactionOrder: number;
  kRateConstant: number;
  fa0MolS: number;
  cstrSingleVolumeL: number;
  pfrVolumeL: number;
  cstrToPfrVolumeRatio: number;
  cstrSeriesTotalVolumeL: number;
  cstrSpaceTimeS: number;
  pfrSpaceTimeS: number;
  damkohlerPfr: number;
  adiabaticOutletTempK: number;
  levenspielCurve: LevenspielPoint[];
}
