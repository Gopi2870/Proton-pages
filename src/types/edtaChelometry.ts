export interface MetalEdtaSpec {
  id: string;
  metalIon: string;
  name: string;
  charge: number;
  logKf: number;
  recommendedPh: number;
  indicator: string;
  notes: string;
}

export interface EdtaCurvePoint {
  volumeEdtaMl: number;
  pmValue: number;
  freeMetalM: number;
}

export interface EdtaTitrationResult {
  metal: MetalEdtaSpec;
  ph: number;
  alphaY4Fraction: number;
  logKfConditional: number;
  kfConditional: number;
  equivalenceVolumeMl: number;
  pmAtEquivalence: number;
  quantitativeEndpointFeasible: boolean;
  minimumPhEstimate: number;
  titrationCurve: EdtaCurvePoint[];
}
