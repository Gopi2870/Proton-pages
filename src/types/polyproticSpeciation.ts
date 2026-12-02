export interface PolyproticSystemSpec {
  id: string;
  name: string;
  formula: string;
  pkaValues: number[];
  speciesLabels: string[];
  isAminoAcid: boolean;
  neutralSpeciesIndex: number | null;
  notes: string;
}

export interface SpeciationCurvePoint {
  ph: number;
  fractions: number[];
  bufferCapacityBeta: number;
}

export interface PolyproticAnalysisResult {
  system: PolyproticSystemSpec;
  totalConcM: number;
  targetPh: number;
  fractionsAtPh: Record<string, number>;
  dominantSpecies: string;
  bufferCapacityAtPh: number;
  maxBufferCapacity: number;
  isoelectricPointPi: number | null;
  curve: SpeciationCurvePoint[];
}
