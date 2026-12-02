import type {
  AxialProfilePoint,
  EffectivenessCurvePoint,
  PackedBedRequest,
  PackedBedResponse,
  PelletGeometry,
} from '../types/packedBedReactor';

function factorial(n: number): number {
  let res = 1;
  for (let i = 2; i <= n; i += 1) res *= i;
  return res;
}

export function computeEffectivenessFactor(phi: number, geometry: PelletGeometry): number {
  if (phi < 1e-6) return 1.0;
  if (geometry === 'slab') {
    return Math.tanh(phi) / phi;
  }
  if (geometry === 'cylinder') {
    if (phi < 10.0) {
      let i0 = 0;
      let i1 = 0;
      for (let k = 0; k < 18; k += 1) {
        const fk = factorial(k);
        i0 += Math.pow(phi / 2.0, 2 * k) / (fk * fk);
        i1 += Math.pow(phi / 2.0, 2 * k + 1) / (fk * factorial(k + 1));
      }
      return (2.0 * i1) / (phi * i0);
    }
    return 2.0 / phi;
  }
  const cothPhi = phi < 300.0 ? 1.0 / Math.tanh(phi) : 1.0;
  return (3.0 / (phi * phi)) * (phi * cothPhi - 1.0);
}

export function simulatePackedBedFallback(req: PackedBedRequest): PackedBedResponse {
  const phi = req.pellet_radius_m * Math.sqrt(req.rate_constant_k / req.effective_diffusivity_de);
  const eta = computeEffectivenessFactor(phi, req.geometry);

  const cWp =
    (req.observed_rate_mol_m3_s * req.pellet_radius_m * req.pellet_radius_m) /
    (req.effective_diffusivity_de * req.bulk_concentration_mol_m3);

  let regime = 'Strong Pore Diffusion Limitation (Internal Mass-Transfer Control)';
  if (cWp < 0.3) {
    regime = 'Kinetic Control (Negligible Internal Diffusion Resistance)';
  } else if (cWp <= 3.0) {
    regime = 'Intermediate Regime (Mixed Kinetic & Pore Diffusion Control)';
  }

  const dpParticle = 2.0 * req.pellet_radius_m;
  const eps = req.bed_void_fraction;
  const viscousTerm =
    (150.0 * req.fluid_viscosity_pas * req.superficial_velocity_ms * Math.pow(1.0 - eps, 2)) /
    (dpParticle * dpParticle * Math.pow(eps, 3));
  const kineticTerm =
    (1.75 * req.fluid_density_kgm3 * req.superficial_velocity_ms * req.superficial_velocity_ms * (1.0 - eps)) /
    (dpParticle * Math.pow(eps, 3));
  const dpDl = viscousTerm + kineticTerm;

  const steps = 25;
  const dz = req.bed_length_m / steps;
  const alphaL = (2.0 * dpDl * req.bed_length_m) / req.inlet_pressure_pa;
  const kEff = eta * req.rate_constant_k;

  const axialProfile: AxialProfilePoint[] = [];
  let y = 1.0;
  let x = 0.0;
  for (let i = 0; i <= steps; i += 1) {
    const z = i * dz;
    const arg = Math.max(0.01, 1.0 - (alphaL * z) / req.bed_length_m);
    y = Math.sqrt(arg);
    if (i > 0) {
      const dx = kEff * (1.0 - x) * y * (dz / req.superficial_velocity_ms);
      x = Math.min(0.9999, x + dx);
    }
    axialProfile.push({
      position_m: Number(z.toFixed(4)),
      pressure_ratio_y: Number(y.toFixed(5)),
      conversion_x: Number(x.toFixed(5)),
    });
  }

  const outletP = req.inlet_pressure_pa * y;
  const totalDp = req.inlet_pressure_pa - outletP;

  const phiGrid = [0.1, 0.2, 0.4, 0.7, 1.0, 1.5, 2.0, 3.0, 5.0, 8.0, 12.0, 16.0, 20.0];
  const effectivenessCurve: EffectivenessCurvePoint[] = phiGrid.map((p) => ({
    thiele_modulus: p,
    effectiveness_factor: Number(computeEffectivenessFactor(p, req.geometry).toFixed(5)),
  }));

  return {
    geometry: req.geometry,
    thiele_modulus: Number(phi.toFixed(4)),
    effectiveness_factor: Number(eta.toFixed(5)),
    weisz_prater_cwp: Number(cWp.toFixed(4)),
    regime,
    ergun_dp_dl_pa_m: Number(dpDl.toFixed(2)),
    total_pressure_drop_pa: Number(totalDp.toFixed(2)),
    outlet_pressure_pa: Number(outletP.toFixed(2)),
    outlet_conversion: Number(x.toFixed(5)),
    effectiveness_curve: effectivenessCurve,
    axial_profile: axialProfile,
  };
}

export const packedBedReactorService = {
  async simulate(req: PackedBedRequest): Promise<PackedBedResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/packed-bed-reactor/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as PackedBedResponse;
    } catch {
      return simulatePackedBedFallback(req);
    }
  },
};
