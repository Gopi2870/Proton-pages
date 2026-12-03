import type { ErgunRequest, ErgunResponse } from '../types/ergun';

export async function simulateErgun(req: ErgunRequest): Promise<ErgunResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/ergun/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as ErgunResponse;
    }
  } catch {
    // Fallback to deterministic local Ergun equation model
  }

  const dpM = req.particle_diameter_mm / 1000;
  const eps = req.void_fraction;
  const oneMinusEps = 1 - eps;
  const eps3 = eps * eps * eps;

  const viscousGrad =
    150 *
    ((oneMinusEps * oneMinusEps) / eps3) *
    ((req.fluid_viscosity_pa_s * req.superficial_velocity_m_s) / (dpM * dpM));
  const inertialGrad =
    1.75 *
    (oneMinusEps / eps3) *
    ((req.fluid_density_kg_m3 * req.superficial_velocity_m_s * req.superficial_velocity_m_s) / dpM);
  const dpTotal = (viscousGrad + inertialGrad) * req.bed_length_m;
  const reP =
    (req.fluid_density_kg_m3 * req.superficial_velocity_m_s * dpM) /
    (req.fluid_viscosity_pa_s * oneMinusEps);

  let regime = 'Transitional (Ergun)';
  if (reP < 10) regime = 'Laminar (Blake-Kozeny)';
  else if (reP > 1000) regime = 'Turbulent (Burke-Plummer)';

  return {
    viscous_term_pa_m: Number(viscousGrad.toFixed(2)),
    inertial_term_pa_m: Number(inertialGrad.toFixed(2)),
    pressure_drop_pa: Number(dpTotal.toFixed(1)),
    particle_reynolds: Number(reP.toFixed(2)),
    flow_regime: regime,
  };
}
