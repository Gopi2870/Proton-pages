export interface MineralLatticeEntry {
  id: string;
  name: string;
  formula: string;
  crystalSystem: string;
  mohsHardness: number;
  madelungConstant: number | null;
  coordination: string;
  latticeEnergyExpKj: number | null;
  ksp: number | null;
  uses: string;
}

export interface ShannonIonSpec {
  id: string;
  symbol: string;
  kind: 'cation' | 'anion';
  charge: number;
  radiusPm: number;
  hydrationDhKj: number;
}

export interface LatticeEnergyResult {
  formulaUnit: string;
  cation: ShannonIonSpec;
  anion: ShannonIonSpec;
  stoichM: number;
  stoichX: number;
  interionicDistancePm: number;
  radiusRatioRcRa: number;
  predictedGeometry: string;
  kapustinskiiUKjMol: number;
  hydrationSumKjMol: number;
  estimatedEnthalpySolutionKjMol: number;
  dissolutionThermodynamics: string;
}
