import type {
  CycloneSeparatorRequest,
  CycloneSeparatorResponse,
  GradeEfficiencyPoint,
} from '../types/cycloneSeparator';

export function simulateCycloneSeparatorFallback(
  req: CycloneSeparatorRequest
): CycloneSeparatorResponse {
  const dC = req.cyclone_diameter_m;
  const w = 0.25 * dC;
  const h = 0.5 * dC;
  const dE = 0.5 * dC;

  const num = 9.0 * req.gas_viscosity_pas * w;
  const den =
    2.0 *
    Math.PI *
    req.effective_turns_ne *
    req.inlet_velocity_ms *
    Math.max(1.0, req.particle_density_kgm3 - req.gas_density_kgm3);
  const d50Um = Math.sqrt(num / den) * 1e6;

  const targetEff = 100.0 / (1.0 + Math.pow(d50Um / req.target_particle_um, 2));
  const nh = 16.0 * ((h * w) / (dE * dE));
  const dpPa = 0.5 * req.gas_density_kgm3 * Math.pow(req.inlet_velocity_ms, 2) * nh;

  const sizesUm = [0.5, 1.0, 2.0, 3.0, 5.0, 7.5, 10.0, 15.0, 20.0, 30.0, 40.0, 50.0];
  const gradeCurve: GradeEfficiencyPoint[] = sizesUm.map((s) => ({
    particle_um: s,
    efficiency_pct: Number((100.0 / (1.0 + Math.pow(d50Um / s, 2))).toFixed(2)),
  }));

  return {
    cut_diameter_um: Number(d50Um.toFixed(3)),
    target_efficiency_pct: Number(targetEff.toFixed(2)),
    pressure_drop_pa: Number(dpPa.toFixed(2)),
    inlet_width_m: Number(w.toFixed(3)),
    inlet_height_m: Number(h.toFixed(3)),
    grade_curve: gradeCurve,
  };
}

export const cycloneSeparatorService = {
  async simulate(req: CycloneSeparatorRequest): Promise<CycloneSeparatorResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/cyclone-separator/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as CycloneSeparatorResponse;
    } catch {
      return simulateCycloneSeparatorFallback(req);
    }
  },
};
