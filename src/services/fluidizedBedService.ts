import type {
  FluidizationCurvePoint,
  FluidizedBedRequest,
  FluidizedBedResponse,
} from '../types/fluidizedBed';

const G = 9.80665;

export function simulateFluidizedBedFallback(req: FluidizedBedRequest): FluidizedBedResponse {
  const dp = req.particle_diameter_m;
  const rhoP = req.particle_density_kgm3;
  const rhoG = req.gas_density_kgm3;
  const mu = req.gas_viscosity_pas;
  const epsMf = req.void_fraction_mf;

  const ar = (Math.pow(dp, 3) * rhoG * Math.max(1, rhoP - rhoG) * G) / (mu * mu);
  const reMf = Math.sqrt(33.7 * 33.7 + 0.0408 * ar) - 33.7;
  const uMf = (reMf * mu) / (rhoG * dp);

  const dStar = Math.pow(ar, 1 / 3);
  const uStar = 1.0 / (18.0 / (dStar * dStar) + 0.591 / Math.sqrt(dStar));
  const uT = uStar * Math.pow((mu * Math.max(1, rhoP - rhoG) * G) / (rhoG * rhoG), 1 / 3);

  const dpFluidized = Math.max(1, rhoP - rhoG) * (1 - epsMf) * G * req.static_bed_height_m;

  const u0 = req.superficial_velocity_ms;
  let regime = 'Pneumatic Transport / Entrainment (u0 > U_t)';
  let epsExp = 0.96;
  let hExp = req.static_bed_height_m * ((1 - epsMf) / (1 - epsExp));

  if (u0 < uMf) {
    regime = 'Fixed Bed (Packed)';
    epsExp = epsMf;
    hExp = req.static_bed_height_m;
  } else if (u0 <= uT) {
    regime = 'Fluidized Bed (Bubbling / Turbulent)';
    epsExp = Math.min(0.95, Math.max(epsMf, Math.pow(u0 / Math.max(uT, 1e-6), 1 / 3.5)));
    hExp = req.static_bed_height_m * ((1 - epsMf) / (1 - epsExp));
  }

  const uMax = Math.max(uT * 1.1, u0 * 1.3, uMf * 3.0);
  const steps = 15;
  const curve: FluidizationCurvePoint[] = [];
  for (let i = 1; i <= steps; i += 1) {
    const u = (uMax * i) / steps;
    let dpVal = dpFluidized * 0.85;
    let ptRegime = 'Entrained';
    if (u < uMf) {
      dpVal = dpFluidized * (u / Math.max(uMf, 1e-9));
      ptRegime = 'Fixed';
    } else if (u <= uT) {
      dpVal = dpFluidized;
      ptRegime = 'Fluidized';
    }
    curve.push({
      velocity_ms: Number(u.toFixed(4)),
      pressure_drop_pa: Number(dpVal.toFixed(2)),
      regime: ptRegime,
    });
  }

  return {
    archimedes_number: Number(ar.toFixed(2)),
    reynolds_mf: Number(reMf.toFixed(4)),
    u_mf_ms: Number(uMf.toFixed(5)),
    u_terminal_ms: Number(uT.toFixed(4)),
    operating_regime: regime,
    expanded_bed_height_m: Number(hExp.toFixed(3)),
    expanded_void_fraction: Number(epsExp.toFixed(4)),
    fluidized_pressure_drop_pa: Number(dpFluidized.toFixed(2)),
    curve,
  };
}

export const fluidizedBedService = {
  async simulate(req: FluidizedBedRequest): Promise<FluidizedBedResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/fluidized-bed/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as FluidizedBedResponse;
    } catch {
      return simulateFluidizedBedFallback(req);
    }
  },
};
