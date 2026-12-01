export interface AsymmetricCatalystSpec {
  id: string;
  name: string;
  reactionType: string;
  catalystSystem: string;
  substrate: string;
  majorProduct: string;
  deltaDeltaGKjMol: number;
  defaultTempK: number;
  nleBehavior: string;
  kaganGFactor: number;
  chiralColumn: string;
  tMajorMin: number;
  tMinorMin: number;
}

export interface HplcPoint {
  timeMin: number;
  uvSignalMau: number;
}

export interface NlePoint {
  catalystEePct: number;
  productEePct: number;
  linearReferencePct: number;
}

export interface AsymmetricAnalysisResult {
  catalyst: AsymmetricCatalystSpec;
  temperatureK: number;
  deltaDeltaGUsedKjMol: number;
  enantiomericRatioMax: number;
  enantiomericExcessPct: number;
  majorEnantiomerPct: number;
  minorEnantiomerPct: number;
  hplcResolutionRs: number;
  hplcChromatogram: HplcPoint[];
  nleCurve: NlePoint[];
}
