export type InhibitorMode = 'none' | 'competitive' | 'uncompetitive' | 'noncompetitive';

export interface EnzymePresetSpec {
  id: string;
  name: string;
  ecNumber: string;
  reaction: string;
  substrateName: string;
  kcatPerS: number;
  kmMm: number;
  hillN: number;
  ksiMm: number | null;
  defaultEnzymeNm: number;
  defaultKiMm: number;
  notes: string;
}

export interface SaturationPoint {
  substrateMm: number;
  velocityUmS: number;
  uninhibitedUmS: number;
  invSubstrateMm: number | null;
  invVelocity: number | null;
}

export interface ProgressPoint {
  timeS: number;
  substrateMm: number;
  productMm: number;
}

export interface EnzymeKineticsResult {
  enzyme: EnzymePresetSpec;
  inhibitorMode: InhibitorMode;
  vmaxTrueUmS: number;
  vmaxApparentUmS: number;
  kmApparentMm: number;
  catalyticEfficiencyMInvS: number;
  lineweaverSlope: number | null;
  lineweaverYIntercept: number;
  saturationCurve: SaturationPoint[];
  progressCurve: ProgressPoint[];
}
