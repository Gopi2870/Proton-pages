export interface NmrMultipletSpec {
  shiftPpm: number;
  multiplicity: string;
  splittingLines: number;
  integrationH: number;
  jCouplingHz: number;
  assignment: string;
}

export interface IrPeakSpec {
  wavenumberCm1: number;
  transmittancePct: number;
  shape: string;
  bondAssignment: string;
}

export interface MsPeakSpec {
  mz: number;
  relativeIntensity: number;
  annotation: string;
}

export interface SpectrumPoint {
  x: number;
  y: number;
}

export interface SpectralUnknownSummary {
  id: string;
  title: string;
  formula: string;
  dbe: number;
  difficulty: string;
  candidateStructures: string[];
}

export interface SpectralUnknownDetail extends SpectralUnknownSummary {
  spectrometerFreqMhz: number;
  irPeaks: IrPeakSpec[];
  nmrMultiplets: NmrMultipletSpec[];
  msPeaks: MsPeakSpec[];
  nmrSpectrumCurve: SpectrumPoint[];
  irSpectrumCurve: SpectrumPoint[];
}

export interface ElucidationVerifyResult {
  unknownId: string;
  isCorrect: boolean;
  correctStructure: string;
  formula: string;
  dbe: number;
  diagnosticRationale: string;
}

export interface FormulaDbeResult {
  formula: string;
  dbe: number;
  nominalMass: number;
  evenElectronRuleValid: boolean;
  nitrogenRuleNote: string;
  structuralHints: string[];
}
