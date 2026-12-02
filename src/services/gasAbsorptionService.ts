import type {
  AbsorptionProfilePoint,
  GasAbsorptionRequest,
  GasAbsorptionResponse,
} from '../types/gasAbsorption';

export function simulateGasAbsorptionFallback(req: GasAbsorptionRequest): GasAbsorptionResponse {
  const g = req.gas_flow_mol_s;
  const l = req.liquid_flow_mol_s;
  const m = req.henry_slope_m;
  const yIn = req.inlet_gas_mole_frac;
  const yOut = yIn * (1.0 - req.target_removal_pct / 100.0);

  const a = l / (m * g);
  let ntuOg = 0;
  if (Math.abs(a - 1.0) < 1e-5) {
    ntuOg = (yIn - yOut) / Math.max(yOut, 1e-9);
  } else {
    const ratio = (yIn / Math.max(yOut, 1e-9)) * (1.0 - 1.0 / a) + 1.0 / a;
    ntuOg = Math.log(Math.max(1.0001, ratio)) / (1.0 - 1.0 / a);
  }

  const packingHeight = ntuOg * req.htu_og_m;
  const xOut = (g / l) * (yIn - yOut);

  const profile: AbsorptionProfilePoint[] = [];
  for (let i = 0; i <= 10; i += 1) {
    const frac = i / 10.0;
    const yZ = yIn * Math.pow(yOut / yIn, frac);
    const xZ = xOut * (1.0 - frac);
    profile.push({
      height_frac: Number(frac.toFixed(2)),
      gas_mole_frac: Number(yZ.toFixed(5)),
      liquid_mole_frac: Number(xZ.toFixed(5)),
    });
  }

  return {
    absorption_factor_a: Number(a.toFixed(4)),
    outlet_gas_mole_frac: Number(yOut.toFixed(6)),
    outlet_liquid_mole_frac: Number(xOut.toFixed(5)),
    ntu_og: Number(ntuOg.toFixed(3)),
    packing_height_m: Number(packingHeight.toFixed(3)),
    profile,
  };
}

export const gasAbsorptionService = {
  async simulate(req: GasAbsorptionRequest): Promise<GasAbsorptionResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/gas-absorption/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as GasAbsorptionResponse;
    } catch {
      return simulateGasAbsorptionFallback(req);
    }
  },
};
