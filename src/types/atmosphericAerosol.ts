/**
 * Atmospheric Chemistry & Aerosol Microphysics Types (PR #059)
 */

export interface AerosolModeSpec {
  modeName: 'nucleation' | 'aitken' | 'accumulation' | 'coarse' | string;
  numberConcCm3: number;
  geometricMeanDiameterNm: number;
  geometricStdDev: number;
}

export interface AerosolPresetRegime {
  id: string;
  name: string;
  environment: string;
  modes: AerosolModeSpec[];
  densityGCm3: number;
  kappaHygroscopicity: number;
  refractiveIndexReal: number;
  singleScatteringAlbedo: number;
  sulfateUgM3: number;
  nitrateUgM3: number;
  ammoniumUgM3: number;
  organicUgM3: number;
  description: string;
}

export interface SizeDistributionPoint {
  diameterNm: number;
  dnDlogdpCm3: number;
  dsDlogdpUm2Cm3: number;
  dvDlogdpUm3Cm3: number;
}

export interface SizeDistributionResult {
  regimeName: string;
  temperatureK: number;
  relativeHumidityPct: number;
  hygroscopicGrowthFactor: number;
  totalNumberCm3: number;
  totalSurfaceAreaUm2Cm3: number;
  totalVolumeUm3Cm3: number;
  pm1UgM3: number;
  pm25UgM3: number;
  pm10UgM3: number;
  effectiveDiameterNm: number;
  extinctionCoeffMmInv: number;
  scatteringCoeffMmInv: number;
  angstromExponent: number;
  koschmiederVisibilityKm: number;
  distributionCurve: SizeDistributionPoint[];
  scientificNotes: string;
}

export interface CoagulationTrajectoryPoint {
  timeHours: number;
  nucleationCm3: number;
  aitkenCm3: number;
  accumulationCm3: number;
  totalNumberCm3: number;
  meanDiameterNm: number;
  nucleationRateCm3S: number;
}

export interface CoagulationNucleationResult {
  temperatureK: number;
  pressureHpa: number;
  h2so4VaporCm3: number;
  nh3Ppb: number;
  relativeHumidityPct: number;
  initialNucleationRateCm3S: number;
  coagulationKernelSelfCm3S: number;
  coagulationKernelScavCm3S: number;
  condensationSinkSInv: number;
  characteristicCoagTimescaleHr: number;
  finalTotalNumberCm3: number;
  numberDecayFraction: number;
  trajectory: CoagulationTrajectoryPoint[];
  microphysicsSummary: string;
}

export interface HygroscopicGrowthPoint {
  relativeHumidityPct: number;
  growthFactor: number;
  wetDiameterNm: number;
  wetPm25UgM3: number;
}

export interface GasParticlePartitioningResult {
  temperatureK: number;
  relativeHumidityPct: number;
  totalSulfateUgM3: number;
  totalNitrateUgM3: number;
  totalAmmoniumUgM3: number;
  sulfateNeutralizationRatio: number;
  chemicalRegime: string;
  deliquescenceRhPct: number;
  kpNh4no3Ppb2: number;
  particulateSo4UgM3: number;
  particulateNo3UgM3: number;
  particulateNh4UgM3: number;
  gasHno3UgM3: number;
  gasNh3UgM3: number;
  particulateNitrateFraction: number;
  inorganicPm25DryUgM3: number;
  inorganicPm25WetUgM3: number;
  hygroscopicGrowthFactor: number;
  kohlerGrowthCurve: HygroscopicGrowthPoint[];
  thermodynamicNotes: string;
}
