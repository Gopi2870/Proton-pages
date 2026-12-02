export interface LatimerSeriesSummary {
  id: string;
  elementSymbol: string;
  elementName: string;
  phRegime: string;
  phValue: number;
  speciesCount: number;
}

export interface LatimerCouple {
  fromState: number;
  toState: number;
  e0Volts: number;
}

export interface FrostPoint {
  formula: string;
  oxidationState: number;
  voltEquivalentNe0: number;
  deltaG0VsElementKj: number;
  disproportionates: boolean;
  adjacentELeft: number | null;
  adjacentERight: number | null;
  colorHex: string;
  notes: string;
}

export interface FrostDiagramResult {
  id: string;
  elementSymbol: string;
  elementName: string;
  phRegime: string;
  phValue: number;
  thermodynamicSinkFormula: string;
  thermodynamicSinkState: number;
  disproportionationProne: string[];
  points: FrostPoint[];
  couples: LatimerCouple[];
}

export interface PairwisePotentialResult {
  seriesId: string;
  oxidizedFormula: string;
  reducedFormula: string;
  electronsN: number;
  e0Volts: number;
  deltaG0KjMol: number;
}
