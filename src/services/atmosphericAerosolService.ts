/**
 * Atmospheric Chemistry & Aerosol Microphysics Client Service (PR #059)
 * Dual-layer architecture: calls FastAPI backend when available, with full
 * deterministic client-side microphysics & thermodynamic offline fallback.
 */

import { apiClient } from './api';
import {
  AerosolPresetRegime,
  CoagulationNucleationResult,
  CoagulationTrajectoryPoint,
  GasParticlePartitioningResult,
  HygroscopicGrowthPoint,
  SizeDistributionPoint,
  SizeDistributionResult,
} from '../types/atmosphericAerosol';

const K_BOLTZMANN = 1.380649e-23;
const R_GAS = 8.314462618;
const AVOGADRO = 6.02214076e23;

const M_SO4 = 96.06;
const M_NO3 = 62.0049;
const M_NH4 = 18.0385;
const M_HNO3 = 63.0128;
const M_NH3 = 17.0305;

export const CURATED_AEROSOL_REGIMES: AerosolPresetRegime[] = [
  {
    id: 'urban_polluted',
    name: 'Urban Polluted Megacity Plume',
    environment: 'Urban Boundary Layer',
    modes: [
      { modeName: 'nucleation', numberConcCm3: 32000, geometricMeanDiameterNm: 14, geometricStdDev: 1.75 },
      { modeName: 'aitken', numberConcCm3: 24000, geometricMeanDiameterNm: 45, geometricStdDev: 1.65 },
      { modeName: 'accumulation', numberConcCm3: 5200, geometricMeanDiameterNm: 175, geometricStdDev: 1.6 },
      { modeName: 'coarse', numberConcCm3: 4.2, geometricMeanDiameterNm: 2400, geometricStdDev: 2.1 },
    ],
    densityGCm3: 1.55,
    kappaHygroscopicity: 0.35,
    refractiveIndexReal: 1.5,
    singleScatteringAlbedo: 0.87,
    sulfateUgM3: 10.5,
    nitrateUgM3: 14.2,
    ammoniumUgM3: 7.8,
    organicUgM3: 22.0,
    description:
      'High-number nucleation & Aitken traffic emissions coupled with secondary inorganic sulfate/nitrate accumulation.',
  },
  {
    id: 'marine_clean',
    name: 'Remote Marine Boundary Layer',
    environment: 'Open Ocean',
    modes: [
      { modeName: 'nucleation', numberConcCm3: 180, geometricMeanDiameterNm: 16, geometricStdDev: 1.55 },
      { modeName: 'aitken', numberConcCm3: 290, geometricMeanDiameterNm: 52, geometricStdDev: 1.6 },
      { modeName: 'accumulation', numberConcCm3: 140, geometricMeanDiameterNm: 195, geometricStdDev: 1.5 },
      { modeName: 'coarse', numberConcCm3: 6.5, geometricMeanDiameterNm: 2800, geometricStdDev: 2.0 },
    ],
    densityGCm3: 1.85,
    kappaHygroscopicity: 0.95,
    refractiveIndexReal: 1.48,
    singleScatteringAlbedo: 0.98,
    sulfateUgM3: 1.8,
    nitrateUgM3: 0.4,
    ammoniumUgM3: 0.5,
    organicUgM3: 0.6,
    description:
      'Clean marine air dominated by hygroscopic sea-salt coarse spray and DMS-derived non-sea-salt sulfate accumulation.',
  },
  {
    id: 'continental_background',
    name: 'Rural Continental Background',
    environment: 'Forested Continental',
    modes: [
      { modeName: 'nucleation', numberConcCm3: 1200, geometricMeanDiameterNm: 15, geometricStdDev: 1.65 },
      { modeName: 'aitken', numberConcCm3: 2100, geometricMeanDiameterNm: 58, geometricStdDev: 1.7 },
      { modeName: 'accumulation', numberConcCm3: 980, geometricMeanDiameterNm: 165, geometricStdDev: 1.55 },
      { modeName: 'coarse', numberConcCm3: 1.1, geometricMeanDiameterNm: 2600, geometricStdDev: 2.05 },
    ],
    densityGCm3: 1.45,
    kappaHygroscopicity: 0.28,
    refractiveIndexReal: 1.51,
    singleScatteringAlbedo: 0.93,
    sulfateUgM3: 3.4,
    nitrateUgM3: 2.1,
    ammoniumUgM3: 1.7,
    organicUgM3: 7.5,
    description:
      'Biogenic secondary organic aerosol (SOA) from monoterpene/isoprene oxidation mixed with aged regional sulfate.',
  },
  {
    id: 'biomass_burning_plume',
    name: 'Wildfire & Biomass Burning Smoke',
    environment: 'Aged Smoke Plume',
    modes: [
      { modeName: 'aitken', numberConcCm3: 11500, geometricMeanDiameterNm: 75, geometricStdDev: 1.6 },
      { modeName: 'accumulation', numberConcCm3: 14800, geometricMeanDiameterNm: 215, geometricStdDev: 1.48 },
      { modeName: 'coarse', numberConcCm3: 5.8, geometricMeanDiameterNm: 2900, geometricStdDev: 2.0 },
    ],
    densityGCm3: 1.35,
    kappaHygroscopicity: 0.14,
    refractiveIndexReal: 1.55,
    singleScatteringAlbedo: 0.82,
    sulfateUgM3: 2.8,
    nitrateUgM3: 4.5,
    ammoniumUgM3: 2.2,
    organicUgM3: 68.0,
    description:
      'Optically thick smoke plume dominated by aged accumulation-mode carbonaceous organics and black carbon.',
  },
  {
    id: 'stratospheric_sulfate',
    name: 'Stratospheric Junge Sulfate Layer',
    environment: 'Lower Stratosphere (20 km)',
    modes: [
      { modeName: 'aitken', numberConcCm3: 12, geometricMeanDiameterNm: 68, geometricStdDev: 1.5 },
      { modeName: 'accumulation', numberConcCm3: 18, geometricMeanDiameterNm: 280, geometricStdDev: 1.42 },
    ],
    densityGCm3: 1.68,
    kappaHygroscopicity: 0.72,
    refractiveIndexReal: 1.44,
    singleScatteringAlbedo: 0.999,
    sulfateUgM3: 0.65,
    nitrateUgM3: 0.05,
    ammoniumUgM3: 0.02,
    organicUgM3: 0.02,
    description:
      'Volcanic/COS-derived aqueous H2SO4 droplets controlling stratospheric albedo and heterogeneous ozone chemistry.',
  },
];

function airViscosityPaS(temperatureK: number): number {
  const t0 = 291.15;
  const mu0 = 1.827e-5;
  const cSuth = 120.0;
  return mu0 * ((t0 + cSuth) / (temperatureK + cSuth)) * Math.pow(temperatureK / t0, 1.5);
}

function airMeanFreePathM(temperatureK: number, pressureHpa = 1013.25): number {
  const mu = airViscosityPaS(temperatureK);
  const pPa = pressureHpa * 100.0;
  const mAirKg = 0.0289647 / AVOGADRO;
  return (mu / pPa) * Math.sqrt((Math.PI * K_BOLTZMANN * temperatureK) / (2.0 * mAirKg));
}

function cunninghamSlipFactor(diameterM: number, temperatureK: number, pressureHpa = 1013.25): number {
  const lam = airMeanFreePathM(temperatureK, pressureHpa);
  const kn = (2.0 * lam) / Math.max(1e-10, diameterM);
  return 1.0 + kn * (1.257 + 0.4 * Math.exp(-1.1 / Math.max(1e-9, kn)));
}

export function brownianCoagulationKernelCm3S(
  d1Nm: number,
  d2Nm: number,
  temperatureK = 293.15,
  pressureHpa = 1013.25,
  densityGCm3 = 1.5
): number {
  const d1 = d1Nm * 1e-9;
  const d2 = d2Nm * 1e-9;
  const rhoKgM3 = densityGCm3 * 1000.0;
  const mu = airViscosityPaS(temperatureK);

  const cc1 = cunninghamSlipFactor(d1, temperatureK, pressureHpa);
  const cc2 = cunninghamSlipFactor(d2, temperatureK, pressureHpa);

  const diff1 = (K_BOLTZMANN * temperatureK * cc1) / (3.0 * Math.PI * mu * d1);
  const diff2 = (K_BOLTZMANN * temperatureK * cc2) / (3.0 * Math.PI * mu * d2);

  const m1 = (Math.PI / 6.0) * rhoKgM3 * Math.pow(d1, 3);
  const m2 = (Math.PI / 6.0) * rhoKgM3 * Math.pow(d2, 3);

  const c1 = Math.sqrt((8.0 * K_BOLTZMANN * temperatureK) / (Math.PI * m1));
  const c2 = Math.sqrt((8.0 * K_BOLTZMANN * temperatureK) / (Math.PI * m2));

  const l1 = (8.0 * diff1) / (Math.PI * c1);
  const l2 = (8.0 * diff2) / (Math.PI * c2);

  const g1 = (Math.pow(d1 + l1, 3) - Math.pow(d1 * d1 + l1 * l1, 1.5)) / (3.0 * d1 * l1) - d1;
  const g2 = (Math.pow(d2 + l2, 3) - Math.pow(d2 * d2 + l2 * l2, 1.5)) / (3.0 * d2 * l2) - d2;

  const dSum = d1 + d2;
  const diffSum = diff1 + diff2;
  const gComb = Math.sqrt(g1 * g1 + g2 * g2);
  const cComb = Math.sqrt(c1 * c1 + c2 * c2);

  const beta = 1.0 / (dSum / (dSum + 2.0 * gComb) + (8.0 * diffSum) / (cComb * dSum));
  return 2.0 * Math.PI * dSum * diffSum * beta * 1e6;
}

export function kappaKohlerGrowthFactor(relativeHumidityPct: number, kappa: number): number {
  const aw = Math.max(0.01, Math.min(0.98, relativeHumidityPct / 100.0));
  return Math.pow(1.0 + kappa * (aw / (1.0 - aw)), 1.0 / 3.0);
}

function lognormalDnDlogdp(dpNm: number, nI: number, dgNm: number, sigmaG: number): number {
  if (nI <= 0 || dpNm <= 0) return 0;
  const logSg = Math.log10(sigmaG);
  const exponent = -Math.pow(Math.log10(dpNm) - Math.log10(dgNm), 2) / (2.0 * logSg * logSg);
  return (nI / (Math.sqrt(2.0 * Math.PI) * logSg)) * Math.exp(exponent);
}

class AtmosphericAerosolService {
  getCuratedRegimes(): AerosolPresetRegime[] {
    return CURATED_AEROSOL_REGIMES;
  }

  async getCatalog(): Promise<AerosolPresetRegime[]> {
    try {
      const res = await apiClient.get<{ regimes: any[] }>(
        '/chemistry/atmospheric-aerosol/catalog',
        { regimes: CURATED_AEROSOL_REGIMES }
      );
      return (res.data.regimes || CURATED_AEROSOL_REGIMES).map((r: any) => ({
        id: r.id,
        name: r.name,
        environment: r.environment,
        modes: (r.modes || []).map((m: any) => ({
          modeName: m.modeName ?? m.mode_name,
          numberConcCm3: m.numberConcCm3 ?? m.number_conc_cm3,
          geometricMeanDiameterNm: m.geometricMeanDiameterNm ?? m.geometric_mean_diameter_nm,
          geometricStdDev: m.geometricStdDev ?? m.geometric_std_dev,
        })),
        densityGCm3: r.densityGCm3 ?? r.density_g_cm3,
        kappaHygroscopicity: r.kappaHygroscopicity ?? r.kappa_hygroscopicity,
        refractiveIndexReal: r.refractiveIndexReal ?? r.refractive_index_real,
        singleScatteringAlbedo: r.singleScatteringAlbedo ?? r.single_scattering_albedo,
        sulfateUgM3: r.sulfateUgM3 ?? r.sulfate_ug_m3,
        nitrateUgM3: r.nitrateUgM3 ?? r.nitrate_ug_m3,
        ammoniumUgM3: r.ammoniumUgM3 ?? r.ammonium_ug_m3,
        organicUgM3: r.organicUgM3 ?? r.organic_ug_m3,
        description: r.description,
      }));
    } catch {
      return CURATED_AEROSOL_REGIMES;
    }
  }

  evaluateSizeDistributionLocally(params: {
    regimeId: string;
    temperatureK: number;
    relativeHumidityPct: number;
    kappaHygroscopicity?: number;
    binsCount?: number;
  }): SizeDistributionResult {
    const regime =
      CURATED_AEROSOL_REGIMES.find((r) => r.id === params.regimeId) || CURATED_AEROSOL_REGIMES[0];
    const kappa = params.kappaHygroscopicity ?? regime.kappaHygroscopicity;
    const gf = kappaKohlerGrowthFactor(params.relativeHumidityPct, kappa);
    const wetDensity = (regime.densityGCm3 + (Math.pow(gf, 3) - 1.0)) / Math.pow(gf, 3);

    const bins = params.binsCount ?? 60;
    const logMin = Math.log10(3.0);
    const logMax = Math.log10(10000.0);
    const dlogdp = (logMax - logMin) / (bins - 1);

    const curve: SizeDistributionPoint[] = [];
    let totalN = 0;
    let totalS = 0;
    let totalV = 0;
    let pm1Vol = 0;
    let pm25Vol = 0;
    let pm10Vol = 0;
    let sigma550 = 0;
    let sigma450 = 0;

    for (let i = 0; i < bins; i++) {
      const dpWet = Math.pow(10, logMin + i * dlogdp);
      let dnDlog = 0;
      for (const m of regime.modes) {
        dnDlog += lognormalDnDlogdp(dpWet, m.numberConcCm3, m.geometricMeanDiameterNm * gf, m.geometricStdDev);
      }
      const dpUm = dpWet * 1e-3;
      const dsDlog = dnDlog * Math.PI * dpUm * dpUm;
      const dvDlog = dnDlog * (Math.PI / 6.0) * Math.pow(dpUm, 3);

      curve.push({
        diameterNm: parseFloat(dpWet.toFixed(2)),
        dnDlogdpCm3: parseFloat(dnDlog.toFixed(2)),
        dsDlogdpUm2Cm3: parseFloat(dsDlog.toFixed(4)),
        dvDlogdpUm3Cm3: parseFloat(dvDlog.toFixed(6)),
      });

      const weight = dlogdp * (i === 0 || i === bins - 1 ? 0.5 : 1.0);
      totalN += dnDlog * weight;
      totalS += dsDlog * weight;
      const dvBin = dvDlog * weight;
      totalV += dvBin;
      if (dpWet <= 1000) pm1Vol += dvBin;
      if (dpWet <= 2500) pm25Vol += dvBin;
      if (dpWet <= 10000) pm10Vol += dvBin;

      for (const [lamNm, is550] of [
        [550, true],
        [450, false],
      ] as const) {
        const x = (Math.PI * dpWet) / lamNm;
        const rhoOpt = 2.0 * x * (regime.refractiveIndexReal - 1.0);
        const qScat =
          rhoOpt > 0.08
            ? 2.0 -
              (4.0 / Math.max(1e-6, rhoOpt)) * Math.sin(rhoOpt) +
              (4.0 / Math.pow(Math.max(1e-6, rhoOpt), 2)) * (1.0 - Math.cos(rhoOpt))
            : (8.0 / 3.0) *
              Math.pow(x, 4) *
              Math.pow(
                (regime.refractiveIndexReal * regime.refractiveIndexReal - 1.0) /
                  (regime.refractiveIndexReal * regime.refractiveIndexReal + 2.0),
                2
              );
        const dsBin = 0.25 * (dsDlog * weight) * Math.min(3.8, Math.max(0, qScat));
        if (is550) sigma550 += dsBin;
        else sigma450 += dsBin;
      }
    }

    const pm1 = pm1Vol * wetDensity;
    const pm25 = pm25Vol * wetDensity;
    const pm10 = pm10Vol * wetDensity;
    const dEff = ((6.0 * totalV) / Math.max(1e-9, totalS)) * 1000.0;
    const ext550 = sigma550 / Math.max(0.1, regime.singleScatteringAlbedo);
    const angstrom = -Math.log(Math.max(1e-6, sigma450) / Math.max(1e-6, sigma550)) / Math.log(450 / 550);
    const visibility = Math.min(300, 3.912 / Math.max(1e-5, ext550 * 1e-3));

    return {
      regimeName: regime.name,
      temperatureK: params.temperatureK,
      relativeHumidityPct: params.relativeHumidityPct,
      hygroscopicGrowthFactor: parseFloat(gf.toFixed(4)),
      totalNumberCm3: parseFloat(totalN.toFixed(1)),
      totalSurfaceAreaUm2Cm3: parseFloat(totalS.toFixed(2)),
      totalVolumeUm3Cm3: parseFloat(totalV.toFixed(3)),
      pm1UgM3: parseFloat(pm1.toFixed(2)),
      pm25UgM3: parseFloat(pm25.toFixed(2)),
      pm10UgM3: parseFloat(pm10.toFixed(2)),
      effectiveDiameterNm: parseFloat(dEff.toFixed(1)),
      extinctionCoeffMmInv: parseFloat(ext550.toFixed(2)),
      scatteringCoeffMmInv: parseFloat(sigma550.toFixed(2)),
      angstromExponent: parseFloat(angstrom.toFixed(3)),
      koschmiederVisibilityKm: parseFloat(visibility.toFixed(2)),
      distributionCurve: curve,
      scientificNotes: `Simulated 4-mode lognormal spectrum for ${regime.name} at RH = ${params.relativeHumidityPct.toFixed(1)}% (gf = ${gf.toFixed(3)}, PM2.5 = ${pm25.toFixed(2)} ug/m^3).`,
    };
  }

  evaluateCoagulationLocally(params: {
    regimeId: string;
    h2so4VaporCm3: number;
    nh3Ppb: number;
    temperatureK: number;
    pressureHpa: number;
    relativeHumidityPct: number;
    durationHours: number;
    stepsCount?: number;
  }): CoagulationNucleationResult {
    const regime =
      CURATED_AEROSOL_REGIMES.find((r) => r.id === params.regimeId) || CURATED_AEROSOL_REGIMES[0];
    const modeMap = Object.fromEntries(regime.modes.map((m) => [m.modeName, m]));

    let nNuc = modeMap.nucleation?.numberConcCm3 ?? 500;
    const dNuc = modeMap.nucleation?.geometricMeanDiameterNm ?? 14;
    let nAit = modeMap.aitken?.numberConcCm3 ?? 2000;
    const dAit = modeMap.aitken?.geometricMeanDiameterNm ?? 55;
    let nAcc = modeMap.accumulation?.numberConcCm3 ?? 1000;
    const dAcc = modeMap.accumulation?.geometricMeanDiameterNm ?? 180;

    const kNucNuc = brownianCoagulationKernelCm3S(dNuc, dNuc, params.temperatureK, params.pressureHpa, regime.densityGCm3);
    const kNucAit = brownianCoagulationKernelCm3S(dNuc, dAit, params.temperatureK, params.pressureHpa, regime.densityGCm3);
    const kNucAcc = brownianCoagulationKernelCm3S(dNuc, dAcc, params.temperatureK, params.pressureHpa, regime.densityGCm3);
    const kAitAit = brownianCoagulationKernelCm3S(dAit, dAit, params.temperatureK, params.pressureHpa, regime.densityGCm3);
    const kAitAcc = brownianCoagulationKernelCm3S(dAit, dAcc, params.temperatureK, params.pressureHpa, regime.densityGCm3);
    const kAccAcc = brownianCoagulationKernelCm3S(dAcc, dAcc, params.temperatureK, params.pressureHpa, regime.densityGCm3);

    const dvCm2S = 0.08 * Math.pow(params.temperatureK / 298.15, 1.75) * (1013.25 / params.pressureHpa);
    const cs0 = 2.0 * Math.PI * dvCm2S * (nNuc * dNuc * 1e-7 + nAit * dAit * 1e-7 + nAcc * dAcc * 1e-7);

    const tFactor = Math.exp(0.055 * (298.15 - params.temperatureK));
    const rhFactor = 0.4 + 0.012 * params.relativeHumidityPct;
    const nh3Factor = Math.pow(params.nh3Ppb / (0.3 + params.nh3Ppb), 0.7);
    const h2so4Scaled = params.h2so4VaporCm3 / 1e7;
    const j0 = 1.8 * Math.pow(h2so4Scaled, 2.2) * nh3Factor * rhFactor * tFactor * Math.exp(-cs0 / 0.05);

    const steps = params.stepsCount ?? 24;
    const totalSec = params.durationHours * 3600;
    const dt = totalSec / steps;
    const substeps = Math.max(20, Math.ceil(dt / 30));
    const dtSub = dt / substeps;

    const nInitTotal = Math.max(1, nNuc + nAit + nAcc);
    const tCoagHr = 2.0 / Math.max(1e-18, kNucNuc * nInitTotal) / 3600;

    const meanDiam = (nn: number, na: number, nc: number) =>
      (nn * dNuc + na * dAit + nc * dAcc) / Math.max(1e-9, nn + na + nc);

    const trajectory: CoagulationTrajectoryPoint[] = [
      {
        timeHours: 0,
        nucleationCm3: parseFloat(nNuc.toFixed(1)),
        aitkenCm3: parseFloat(nAit.toFixed(1)),
        accumulationCm3: parseFloat(nAcc.toFixed(1)),
        totalNumberCm3: parseFloat((nNuc + nAit + nAcc).toFixed(1)),
        meanDiameterNm: parseFloat(meanDiam(nNuc, nAit, nAcc).toFixed(2)),
        nucleationRateCm3S: parseFloat(j0.toFixed(4)),
      },
    ];

    let curHr = 0;
    for (let s = 0; s < steps; s++) {
      for (let sub = 0; sub < substeps; sub++) {
        const csCurr = 2.0 * Math.PI * dvCm2S * (nNuc * dNuc * 1e-7 + nAit * dAit * 1e-7 + nAcc * dAcc * 1e-7);
        const jCurr = 1.8 * Math.pow(h2so4Scaled, 2.2) * nh3Factor * rhFactor * tFactor * Math.exp(-csCurr / 0.05);

        const dnNuc = jCurr - 0.5 * kNucNuc * nNuc * nNuc - kNucAit * nNuc * nAit - kNucAcc * nNuc * nAcc;
        const dnAit = 0.25 * kNucNuc * nNuc * nNuc - 0.5 * kAitAit * nAit * nAit - kAitAcc * nAit * nAcc;
        const dnAcc = 0.25 * kAitAit * nAit * nAit - 0.5 * kAccAcc * nAcc * nAcc;

        nNuc = Math.max(0, nNuc + dnNuc * dtSub);
        nAit = Math.max(0, nAit + dnAit * dtSub);
        nAcc = Math.max(0, nAcc + dnAcc * dtSub);
      }

      curHr += dt / 3600;
      const csStep = 2.0 * Math.PI * dvCm2S * (nNuc * dNuc * 1e-7 + nAit * dAit * 1e-7 + nAcc * dAcc * 1e-7);
      const jStep = 1.8 * Math.pow(h2so4Scaled, 2.2) * nh3Factor * rhFactor * tFactor * Math.exp(-csStep / 0.05);
      trajectory.push({
        timeHours: parseFloat(curHr.toFixed(2)),
        nucleationCm3: parseFloat(nNuc.toFixed(1)),
        aitkenCm3: parseFloat(nAit.toFixed(1)),
        accumulationCm3: parseFloat(nAcc.toFixed(1)),
        totalNumberCm3: parseFloat((nNuc + nAit + nAcc).toFixed(1)),
        meanDiameterNm: parseFloat(meanDiam(nNuc, nAit, nAcc).toFixed(2)),
        nucleationRateCm3S: parseFloat(jStep.toFixed(4)),
      });
    }

    const finalTotal = nNuc + nAit + nAcc;
    return {
      temperatureK: params.temperatureK,
      pressureHpa: params.pressureHpa,
      h2so4VaporCm3: params.h2so4VaporCm3,
      nh3Ppb: params.nh3Ppb,
      relativeHumidityPct: params.relativeHumidityPct,
      initialNucleationRateCm3S: parseFloat(j0.toFixed(4)),
      coagulationKernelSelfCm3S: kNucNuc,
      coagulationKernelScavCm3S: kNucAcc,
      condensationSinkSInv: parseFloat(cs0.toFixed(5)),
      characteristicCoagTimescaleHr: parseFloat(tCoagHr.toFixed(2)),
      finalTotalNumberCm3: parseFloat(finalTotal.toFixed(1)),
      numberDecayFraction: parseFloat(Math.max(0, (nInitTotal - finalTotal) / nInitTotal).toFixed(4)),
      trajectory,
      microphysicsSummary: `Ternary nucleation J0 = ${j0.toFixed(3)} cm^-3 s^-1 against condensation sink CS = ${cs0.toFixed(4)} s^-1.`,
    };
  }

  evaluatePartitioningLocally(params: {
    totalSulfateUgM3: number;
    totalNitrateUgM3: number;
    totalAmmoniumUgM3: number;
    temperatureK: number;
    relativeHumidityPct: number;
    kappaHygroscopicity: number;
  }): GasParticlePartitioningResult {
    const tK = params.temperatureK;
    const rh = params.relativeHumidityPct;
    const molSo4 = params.totalSulfateUgM3 / M_SO4;
    const molNo3 = params.totalNitrateUgM3 / M_NO3;
    const molNh4 = params.totalAmmoniumUgM3 / M_NH4;

    const ratioR = molSo4 > 0 ? molNh4 / Math.max(1e-9, molSo4) : molNh4 > 0 ? 99 : 0;
    const lnKp = 118.87 - 24084.0 / tK - 6.025 * Math.log(tK);
    const kpDry = Math.exp(lnKp);
    const drh = 61.8 * Math.exp(852.0 * (1.0 / tK - 1.0 / 298.15));
    const kpEff = rh >= drh ? kpDry * Math.pow(1.0 - rh / 100.0, 1.4) * 0.45 : kpDry;
    const umolToPpb = (R_GAS * tK) / 101.325;

    let regime: string;
    let pNh4Mol: number;
    let pNo3Mol: number;

    if (ratioR < 1.0) {
      regime = 'Sulfate-Rich Acidic (H2SO4 / NH4HSO4)';
      pNh4Mol = molNh4;
      pNo3Mol = 0.0;
    } else if (ratioR < 2.0) {
      regime = 'Sulfate-Buffered Transition (NH4HSO4 / (NH4)2SO4)';
      pNh4Mol = molNh4;
      pNo3Mol = 0.0;
    } else {
      regime = 'Ammonia-Rich (NH4NO3 Semi-Volatile Equilibrium)';
      const freeNh3 = (molNh4 - 2.0 * molSo4) * umolToPpb;
      const hno3Tot = molNo3 * umolToPpb;
      let xPpb = 0;
      if (freeNh3 * hno3Tot > kpEff) {
        const b = freeNh3 + hno3Tot;
        const disc = Math.max(0, b * b - 4.0 * (freeNh3 * hno3Tot - kpEff));
        xPpb = Math.max(0, Math.min(freeNh3, hno3Tot, 0.5 * (b - Math.sqrt(disc))));
      }
      pNo3Mol = xPpb / umolToPpb;
      pNh4Mol = 2.0 * molSo4 + pNo3Mol;
    }

    const pSo4Ug = molSo4 * M_SO4;
    const pNo3Ug = pNo3Mol * M_NO3;
    const pNh4Ug = pNh4Mol * M_NH4;
    const gasHno3Ug = Math.max(0, (molNo3 - pNo3Mol) * M_HNO3);
    const gasNh3Ug = Math.max(0, (molNh4 - pNh4Mol) * M_NH3);

    const dryPm25 = pSo4Ug + pNo3Ug + pNh4Ug;
    const gf = kappaKohlerGrowthFactor(rh, params.kappaHygroscopicity);
    const wetPm25 = dryPm25 + (dryPm25 / 1.65) * (Math.pow(gf, 3) - 1.0);

    const kohlerCurve: HygroscopicGrowthPoint[] = [];
    for (let rhPt = 10; rhPt <= 90; rhPt += 10) {
      const gfPt = kappaKohlerGrowthFactor(rhPt, params.kappaHygroscopicity);
      const wetPt = dryPm25 + (dryPm25 / 1.65) * (Math.pow(gfPt, 3) - 1.0);
      kohlerCurve.push({
        relativeHumidityPct: rhPt,
        growthFactor: parseFloat(gfPt.toFixed(4)),
        wetDiameterNm: parseFloat((150 * gfPt).toFixed(2)),
        wetPm25UgM3: parseFloat(wetPt.toFixed(2)),
      });
    }

    return {
      temperatureK: tK,
      relativeHumidityPct: rh,
      totalSulfateUgM3: parseFloat(params.totalSulfateUgM3.toFixed(2)),
      totalNitrateUgM3: parseFloat(params.totalNitrateUgM3.toFixed(2)),
      totalAmmoniumUgM3: parseFloat(params.totalAmmoniumUgM3.toFixed(2)),
      sulfateNeutralizationRatio: parseFloat(Math.min(99, ratioR).toFixed(3)),
      chemicalRegime: regime,
      deliquescenceRhPct: parseFloat(drh.toFixed(2)),
      kpNh4no3Ppb2: parseFloat(kpEff.toFixed(3)),
      particulateSo4UgM3: parseFloat(pSo4Ug.toFixed(2)),
      particulateNo3UgM3: parseFloat(pNo3Ug.toFixed(2)),
      particulateNh4UgM3: parseFloat(pNh4Ug.toFixed(2)),
      gasHno3UgM3: parseFloat(gasHno3Ug.toFixed(2)),
      gasNh3UgM3: parseFloat(gasNh3Ug.toFixed(2)),
      particulateNitrateFraction: molNo3 > 0 ? parseFloat((pNo3Mol / molNo3).toFixed(4)) : 0,
      inorganicPm25DryUgM3: parseFloat(dryPm25.toFixed(2)),
      inorganicPm25WetUgM3: parseFloat(wetPm25.toFixed(2)),
      hygroscopicGrowthFactor: parseFloat(gf.toFixed(4)),
      kohlerGrowthCurve: kohlerCurve,
      thermodynamicNotes: `R = ${ratioR.toFixed(2)} (${regime}), DRH = ${drh.toFixed(1)}%, particulate NO3- = ${pNo3Ug.toFixed(2)} ug/m^3.`,
    };
  }
}

export const atmosphericAerosolService = new AtmosphericAerosolService();
