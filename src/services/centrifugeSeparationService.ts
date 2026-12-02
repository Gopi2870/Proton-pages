import type {
  CentrifugeCurvePoint,
  CentrifugeRequest,
  CentrifugeResponse,
} from '../types/centrifugeSeparation';

const G = 9.80665;

export function simulateCentrifugeFallback(req: CentrifugeRequest): CentrifugeResponse {
  const r2 = req.bowl_radius_m;
  const r1 = Math.min(r2 - 0.005, req.liquid_inner_radius_m);
  const qM3S = req.feed_flow_l_min / 60000.0;
  const drho = Math.max(10.0, req.particle_density_kgm3 - req.fluid_density_kgm3);

  const calcAtRpm = (rpm: number) => {
    const omega = (2.0 * Math.PI * rpm) / 60.0;
    const rcf = (omega * omega * r2) / G;
    const vol = Math.PI * (r2 * r2 - r1 * r1) * req.bowl_length_m;
    const sigma = (vol * omega * omega) / (G * Math.log(r2 / r1));
    const vG = qM3S / (2.0 * sigma);
    const d50Um = Math.sqrt((18.0 * req.fluid_viscosity_pas * vG) / (drho * G)) * 1e6;
    return { omega, rcf, sigma, d50Um };
  };

  const main = calcAtRpm(req.speed_rpm);
  const curve: CentrifugeCurvePoint[] = [];
  for (let i = 1; i <= 10; i += 1) {
    const rpmI = req.speed_rpm * (0.2 * i);
    const pt = calcAtRpm(rpmI);
    curve.push({
      speed_rpm: Math.round(rpmI),
      sigma_m2: Number(pt.sigma.toFixed(2)),
      cut_size_um: Number(pt.d50Um.toFixed(3)),
    });
  }

  return {
    angular_velocity_rad_s: Number(main.omega.toFixed(2)),
    relative_centrifugal_force_g: Number(main.rcf.toFixed(1)),
    sigma_factor_m2: Number(main.sigma.toFixed(2)),
    cut_diameter_um: Number(main.d50Um.toFixed(3)),
    throughput_m3_h: Number((qM3S * 3600.0).toFixed(3)),
    curve,
  };
}

export const centrifugeSeparationService = {
  async simulate(req: CentrifugeRequest): Promise<CentrifugeResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/centrifuge-separation/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as CentrifugeResponse;
    } catch {
      return simulateCentrifugeFallback(req);
    }
  },
};
