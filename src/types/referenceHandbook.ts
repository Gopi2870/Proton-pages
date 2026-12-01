export interface PkaEntry {
  id: string;
  acidFormula: string;
  conjugateBase: string;
  name: string;
  pka: number;
  category: string;
  solvent: string;
}

export interface RedoxHalfCellEntry {
  id: string;
  halfReaction: string;
  oxidant: string;
  reductant: string;
  electronsN: number;
  e0Volts: number;
}

export interface ThermochemEntry {
  id: string;
  formula: string;
  name: string;
  deltaHfKj: number;
  deltaGfKj: number;
  s0JMolK: number;
  cpJMolK: number;
}

export interface SolventEntry {
  id: string;
  name: string;
  formula: string;
  bpC: number;
  dielectric: number;
  uvCutoffNm: number;
  nmr1hResidualPpm: number;
  nmr13cPpm: string;
}

export interface RedoxCellPairResult {
  cathode: RedoxHalfCellEntry;
  anode: RedoxHalfCellEntry;
  balancedElectronsN: number;
  e0CellVolts: number;
  deltaG0KjMol: number;
  spontaneous: boolean;
  cellNotation: string;
}
