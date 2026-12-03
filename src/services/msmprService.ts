import type { MsmprRequest, MsmprResponse } from '../types/msmpr';

export async function simulateMsmpr(req: MsmprRequest): Promise<MsmprResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/msmpr/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as MsmprResponse;
    }
  } catch {
    // Fallback to deterministic local MSMPR model
  }

  const gTauUm = req.growth_rate_um_min * req.residence_time_min;
  const lDomUm = 3 * gTauUm;
  const lMeanUm = 4 * gTauUm;
  const gMMin = req.growth_rate_um_min * 1e-6;
  const n0 = req.nucleation_rate_num_m3_min / gMMin;
  const gTauM = gTauUm * 1e-6;
  const magmaKgM3 =
    6 * req.shape_factor_kv * req.crystal_density_kg_m3 * n0 * Math.pow(gTauM, 4);

  return {
    dominant_crystal_size_um: Number(lDomUm.toFixed(1)),
    mean_crystal_size_um: Number(lMeanUm.toFixed(1)),
    magma_density_kg_m3: Number(magmaKgM3.toFixed(2)),
    nuclei_density_n0_num_m4: Number(n0.toFixed(2)),
  };
}
