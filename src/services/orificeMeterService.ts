import type { OrificeMeterRequest, OrificeMeterResponse } from '../types/orificeMeter';

export async function simulateOrificeMeter(
  req: OrificeMeterRequest
): Promise<OrificeMeterResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/orifice-meter/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as OrificeMeterResponse;
    }
  } catch {
    // Fallback to deterministic local orifice meter model
  }

  const dOrificeM = Math.min(req.orifice_diameter_mm, req.pipe_diameter_mm * 0.9) / 1000;
  const dPipeM = req.pipe_diameter_mm / 1000;
  const beta = dOrificeM / dPipeM;
  const areaOrifice = (Math.PI * dOrificeM * dOrificeM) / 4;
  const dpPa = req.differential_pressure_kpa * 1000;
  const qM3S =
    req.discharge_coeff *
    areaOrifice *
    Math.sqrt((2 * dpPa) / (req.fluid_density_kg_m3 * (1 - Math.pow(beta, 4))));
  const qM3H = qM3S * 3600;
  const mDot = qM3S * req.fluid_density_kg_m3;
  const vOrifice = qM3S / areaOrifice;
  const lossKpa = req.differential_pressure_kpa * (1 - Math.pow(beta, 1.9));

  return {
    beta_ratio: Number(beta.toFixed(3)),
    volumetric_flow_m3_h: Number(qM3H.toFixed(2)),
    mass_flow_kg_s: Number(mDot.toFixed(3)),
    orifice_velocity_m_s: Number(vOrifice.toFixed(2)),
    permanent_head_loss_kpa: Number(lossKpa.toFixed(2)),
  };
}
