import type { CycloneRequest, CycloneResponse } from '../types/cyclone';

export async function simulateCyclone(req: CycloneRequest): Promise<CycloneResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/cyclone/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as CycloneResponse;
    }
  } catch {
    // Fallback to deterministic local Lapple cyclone model
  }

  const deltaRho = Math.max(1, req.particle_density_kg_m3 - req.gas_density_kg_m3);
  const d50M = Math.sqrt(
    (9 * req.gas_viscosity_pa_s * req.inlet_width_m) /
      (2 * Math.PI * req.effective_turns * req.inlet_velocity_m_s * deltaRho)
  );
  const d50Um = d50M * 1e6;
  const ratio = d50Um / Math.max(req.particle_diameter_um, 1e-6);
  const efficiency = 1 / (1 + ratio * ratio);
  const dpPa = 8 * 0.5 * req.gas_density_kg_m3 * req.inlet_velocity_m_s * req.inlet_velocity_m_s;

  return {
    cut_size_d50_um: Number(d50Um.toFixed(2)),
    collection_efficiency: Number(efficiency.toFixed(4)),
    pressure_drop_pa: Number(dpPa.toFixed(1)),
  };
}
