export interface SpectralMotifSpec {
  id: string;
  functionalGroup: string;
  category: string;
  irMinCm1: number;
  irMaxCm1: number;
  irSecondaryCm1: string;
  nmr1hMinPpm: number;
  nmr1hMaxPpm: number;
  nmr13cMinPpm: number;
  nmr13cMaxPpm: number;
  msDiagnosticIons: number[];
  msNeutralLosses: string[];
  uvLambdaMaxNm: number;
  diagnosticNotes: string;
}

export interface SpectralCandidateMatch {
  motif: SpectralMotifSpec;
  confidenceScore: number;
  matchedSignals: string[];
}

export interface SpectralDiagnosisResult {
  totalCandidates: number;
  matches: SpectralCandidateMatch[];
}
