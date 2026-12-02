import type {
  BatchCrystallizationRequest,
  BatchCrystallizationResponse,
  CoolingProfile,
  CrystallizationTimePoint,
} from '../types/batchCrystallization';

function solubilityKgM3(tempC: number): number {
  return 85.0 * Math.exp(0.022 * tempC);
}

function temperatureAt(tFrac: number, t0: number, tf: number, profile: CoolingProfile): number {
  if (profile === 'linear') return t0 - (t0 - tf) * tFrac;
  if (profile === 'natural') return tf + (t0 - tf) * Math.exp(-3.0 * tFrac);
  return t0 - (t0 - tf) * Math.pow(tFrac, 3);
}

export function simulateBatchCrystallizationFallback(
  req: BatchCrystallizationRequest
): BatchCrystallizationResponse {
  const steps = 60;
  const totalSec = req.batch_time_min * 60.0;
  const dt = totalSec / steps;

  let mu0 = 0;
  let mu1 = 0;
  let mu2 = 0;
  let mu3 = 0;

  if (req.seed_mass_kg_m3 > 0) {
    const vSeed = req.shape_factor_kv * Math.pow(req.seed_size_m, 3);
    mu0 = req.seed_mass_kg_m3 / (req.crystal_density_kg_m3 * vSeed);
    mu1 = mu0 * req.seed_size_m;
    mu2 = mu0 * Math.pow(req.seed_size_m, 2);
    mu3 = mu0 * Math.pow(req.seed_size_m, 3);
  }

  let conc = req.initial_conc_kg_m3;
  let maxSigma = 0;
  const trajectory: CrystallizationTimePoint[] = [];

  for (let i = 0; i <= steps; i += 1) {
    const tSec = i * dt;
    const tFrac = i / steps;
    const temp = temperatureAt(tFrac, req.initial_temp_c, req.final_temp_c, req.cooling_profile);
    const cStar = solubilityKgM3(temp);
    const sigma = Math.max(0, (conc - cStar) / cStar);
    if (sigma > maxSigma) maxSigma = sigma;

    const meanUm = mu2 > 1e-12 ? (mu3 / mu2) * 1e6 : req.seed_size_m * 1e6;

    if (i % 3 === 0 || i === steps) {
      trajectory.push({
        time_min: Number((tSec / 60.0).toFixed(2)),
        temp_c: Number(temp.toFixed(2)),
        conc_kg_m3: Number(conc.toFixed(3)),
        solubility_kg_m3: Number(cStar.toFixed(3)),
        supersaturation_sigma: Number(sigma.toFixed(4)),
        mean_size_um: Number(meanUm.toFixed(2)),
      });
    }

    if (i < steps && sigma > 0) {
      const bRate = req.nucleation_kb * Math.pow(sigma, req.nucleation_order_b);
      const gRate = req.growth_kg_m_s * Math.pow(sigma, req.growth_order_g);

      const dmu0 = bRate * dt;
      const dmu1 = gRate * mu0 * dt;
      const dmu2 = 2.0 * gRate * mu1 * dt;
      const dmu3 = 3.0 * gRate * mu2 * dt;
      const dc = -3.0 * req.crystal_density_kg_m3 * req.shape_factor_kv * gRate * mu2 * dt;

      mu0 += dmu0;
      mu1 += dmu1;
      mu2 += dmu2;
      mu3 += dmu3;
      conc = Math.max(cStar, conc + dc);
    }
  }

  const finalCStar = solubilityKgM3(req.final_temp_c);
  const deposited = Math.max(0, req.initial_conc_kg_m3 - conc);
  const yieldPct = (deposited / req.initial_conc_kg_m3) * 100.0;
  const finalMeanUm = mu2 > 1e-12 ? (mu3 / mu2) * 1e6 : req.seed_size_m * 1e6;

  return {
    cooling_profile: req.cooling_profile,
    final_conc_kg_m3: Number(conc.toFixed(3)),
    final_solubility_kg_m3: Number(finalCStar.toFixed(3)),
    crystal_yield_pct: Number(yieldPct.toFixed(2)),
    mean_crystal_size_um: Number(finalMeanUm.toFixed(2)),
    final_nuclei_count_per_m3: Number(mu0.toFixed(2)),
    max_supersaturation_sigma: Number(maxSigma.toFixed(4)),
    trajectory,
  };
}

export const batchCrystallizationService = {
  async simulate(req: BatchCrystallizationRequest): Promise<BatchCrystallizationResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/batch-crystallization/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as BatchCrystallizationResponse;
    } catch {
      return simulateBatchCrystallizationFallback(req);
    }
  },
};
