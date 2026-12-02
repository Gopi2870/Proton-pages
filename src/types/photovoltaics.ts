export interface PvMaterialSpec {
  id: string;
  name: string;
  formula: string;
  bandgapEv: number;
  recordPcePct: number;
  idealityN: number;
  eqeAvg: number;
  notes: string;
}

export interface JvPoint {
  voltageV: number;
  currentDensityMaCm2: number;
  powerMwCm2: number;
}

export interface SqSweepPoint {
  bandgapEv: number;
  sqLimitPct: number;
}

export interface PvSimulationResult {
  material: PvMaterialSpec;
  bandgapUsedEv: number;
  temperatureK: number;
  suns: number;
  jscMaCm2: number;
  vocV: number;
  fillFactorPct: number;
  pcePct: number;
  sqTheoreticalLimitPct: number;
  jvCurve: JvPoint[];
  sqCurve: SqSweepPoint[];
}
