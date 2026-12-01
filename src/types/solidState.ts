export type DopingType = 'intrinsic' | 'n_type' | 'p_type';

export interface SemiconductorMaterial {
  id: string;
  name: string;
  formula: string;
  crystalStructure: string;
  gapNature: string;
  eg0kEv: number;
  applicationNotes: string;
}

export interface DispersionPoint {
  kNormalized: number;
  valenceBandEv: number;
  conductionBandEv: number;
  fermiLevelEv: number;
}

export interface BandSimulationResult {
  material: SemiconductorMaterial;
  temperatureK: number;
  bandgapAtTEv: number;
  opticalCutoffWavelengthNm: number;
  predictedOpticalAppearance: string;
  ncCm3: number;
  nvCm3: number;
  intrinsicCarrierNiCm3: number;
  electronConcentrationNCm3: number;
  holeConcentrationPCm3: number;
  fermiLevelRelVbmEv: number;
  intrinsicFermiRelVbmEv: number;
  conductivityRegime: string;
  dispersionCurve: DispersionPoint[];
  simulationNote: string;
}
