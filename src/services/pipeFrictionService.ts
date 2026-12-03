import type { PipeFrictionRequest, PipeFrictionResponse } from '../types/pipeFriction';

export async function simulatePipeFriction(
  req: PipeFrictionRequest
): Promise<PipeFrictionResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/pipe-friction/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as PipeFrictionResponse;
    }
  } catch {
    // Fallback to deterministic local Haaland/Darcy-Weisbach model
  }

  const dM = req.pipe_diameter_mm / 1000;
  const re = (req.fluid_density_kg_m3 * req.velocity_m_s * dM) / req.fluid_viscosity_pa_s;

  let fD: number;
  let regime: string;
  if (re < 2300) {
    fD = 64 / Math.max(re, 1);
    regime = 'Laminar';
  } else {
    const relRough = req.roughness_mm / req.pipe_diameter_mm / 3.7;
    const invSqrtF = -1.8 * Math.log10(Math.pow(relRough, 1.11) + 6.9 / re);
    fD = 1 / (invSqrtF * invSqrtF);
    regime = re < 4000 ? 'Transitional' : 'Turbulent';
  }

  const dpPa =
    fD * (req.pipe_length_m / dM) * 0.5 * req.fluid_density_kg_m3 * req.velocity_m_s * req.velocity_m_s;
  const headM = dpPa / (req.fluid_density_kg_m3 * 9.81);

  return {
    reynolds_number: Number(re.toFixed(1)),
    darcy_friction_factor: Number(fD.toFixed(5)),
    pressure_drop_kpa: Number((dpPa / 1000).toFixed(2)),
    head_loss_m: Number(headM.toFixed(2)),
    flow_regime: regime,
  };
}
