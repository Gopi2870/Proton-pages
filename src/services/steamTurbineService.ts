import type { SteamTurbineRequest, SteamTurbineResponse } from '../types/steamTurbine';

export async function simulateSteamTurbine(
  req: SteamTurbineRequest
): Promise<SteamTurbineResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/steam-turbine/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as SteamTurbineResponse;
    }
  } catch {
    // Fallback to deterministic local Rankine turbine model
  }

  const dhS = Math.max(10, req.inlet_enthalpy_kj_kg - req.isentropic_exit_enthalpy_kj_kg);
  const dhActual = req.isentropic_efficiency * dhS;
  const h2 = req.inlet_enthalpy_kj_kg - dhActual;
  const powerMw = (req.steam_mass_flow_kg_s * dhActual) / 1000;
  const qInMw = (req.steam_mass_flow_kg_s * (req.inlet_enthalpy_kj_kg - req.condensate_enthalpy_kj_kg)) / 1000;
  const etaTh = powerMw / Math.max(qInMw, 1e-6);

  return {
    actual_exit_enthalpy_kj_kg: Number(h2.toFixed(1)),
    shaft_power_mw: Number(powerMw.toFixed(3)),
    heat_added_mw: Number(qInMw.toFixed(3)),
    rankine_thermal_efficiency: Number(etaTh.toFixed(4)),
  };
}
