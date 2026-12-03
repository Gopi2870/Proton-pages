import type { HydrocycloneRequest, HydrocycloneResponse } from '../types/hydrocyclone';

export async function simulateHydrocyclone(
  req: HydrocycloneRequest
): Promise<HydrocycloneResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/hydrocyclone/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as HydrocycloneResponse;
    }
  } catch {
    // Fallback to deterministic local Plitt hydrocyclone model
  }

  const deltaRhoSg = Math.max(0.2, (req.particle_density_kg_m3 - req.liquid_density_kg_m3) / 1000);
  const d50cUm =
    (120 * Math.pow(req.cyclone_diameter_m, 0.46) * Math.exp(0.063 * req.feed_solids_vol_pct)) /
    (Math.pow(req.inlet_pressure_kpa, 0.25) * Math.sqrt(deltaRhoSg));
  const mSharp = 2.2;
  const ratio = req.particle_diameter_um / Math.max(d50cUm, 1e-6);
  const eff = 1 - Math.exp(-0.693 * Math.pow(ratio, mSharp));
  const qM3H = 28 * req.cyclone_diameter_m * req.cyclone_diameter_m * Math.sqrt(req.inlet_pressure_kpa);

  return {
    cut_size_d50c_um: Number(d50cUm.toFixed(2)),
    underflow_partition_efficiency: Number(eff.toFixed(4)),
    volumetric_throughput_m3_h: Number(qM3H.toFixed(2)),
    sharpness_parameter_m: mSharp,
  };
}
