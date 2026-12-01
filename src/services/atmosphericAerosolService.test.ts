import { describe, expect, it } from 'vitest';
import {
  atmosphericAerosolService,
  brownianCoagulationKernelCm3S,
  kappaKohlerGrowthFactor,
} from './atmosphericAerosolService';

describe('AtmosphericAerosolService Frontend Client', () => {
  it('provides curated atmospheric regimes and kappa-Kohler growth scaling', () => {
    const regimes = atmosphericAerosolService.getCuratedRegimes();
    expect(regimes.length).toBeGreaterThanOrEqual(5);

    const gfDry = kappaKohlerGrowthFactor(25, 0.5);
    const gfWet = kappaKohlerGrowthFactor(85, 0.5);
    expect(gfWet).toBeGreaterThan(gfDry);
    expect(gfDry).toBeGreaterThan(1.0);
  });

  it('computes Fuchs-Sutugin Brownian coagulation kernel accurately', () => {
    const kSelf = brownianCoagulationKernelCm3S(15, 15, 293.15);
    const kScav = brownianCoagulationKernelCm3S(15, 200, 293.15);
    expect(kScav).toBeGreaterThan(kSelf);
    expect(kSelf).toBeGreaterThan(1e-10);
  });

  it('computes multimodal lognormal size distribution and PM mass conservation', () => {
    const res = atmosphericAerosolService.evaluateSizeDistributionLocally({
      regimeId: 'urban_polluted',
      temperatureK: 298.15,
      relativeHumidityPct: 60,
      binsCount: 50,
    });
    expect(res.distributionCurve.length).toBe(50);
    expect(res.pm1UgM3).toBeLessThanOrEqual(res.pm25UgM3);
    expect(res.pm25UgM3).toBeLessThanOrEqual(res.pm10UgM3);
    expect(res.koschmiederVisibilityKm).toBeGreaterThan(0);
  });

  it('simulates ternary nucleation and modal coagulation trajectory', () => {
    const res = atmosphericAerosolService.evaluateCoagulationLocally({
      regimeId: 'continental_background',
      h2so4VaporCm3: 2.5e7,
      nh3Ppb: 3.0,
      temperatureK: 293.15,
      pressureHpa: 1013.25,
      relativeHumidityPct: 55,
      durationHours: 8,
      stepsCount: 16,
    });
    expect(res.trajectory.length).toBe(17);
    expect(res.initialNucleationRateCm3S).toBeGreaterThan(0);
    expect(res.condensationSinkSInv).toBeGreaterThan(0);
  });

  it('solves SO4-NO3-NH4 thermodynamic gas-particle partitioning', () => {
    const acidic = atmosphericAerosolService.evaluatePartitioningLocally({
      totalSulfateUgM3: 15,
      totalNitrateUgM3: 10,
      totalAmmoniumUgM3: 2,
      temperatureK: 285,
      relativeHumidityPct: 65,
      kappaHygroscopicity: 0.55,
    });
    expect(acidic.particulateNo3UgM3).toBe(0);

    const rich = atmosphericAerosolService.evaluatePartitioningLocally({
      totalSulfateUgM3: 5,
      totalNitrateUgM3: 20,
      totalAmmoniumUgM3: 10,
      temperatureK: 280,
      relativeHumidityPct: 80,
      kappaHygroscopicity: 0.55,
    });
    expect(rich.particulateNo3UgM3).toBeGreaterThan(0);
    expect(rich.inorganicPm25WetUgM3).toBeGreaterThan(rich.inorganicPm25DryUgM3);
    expect(rich.kohlerGrowthCurve.length).toBe(9);
  });
});
