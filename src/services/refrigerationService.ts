import type { RefrigerationRequest, RefrigerationResponse } from '../types/refrigeration';

export async function simulateRefrigeration(
  req: RefrigerationRequest
): Promise<RefrigerationResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/refrigeration/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as RefrigerationResponse;
    }
  } catch {
    // Fallback to deterministic local Carnot COP model
  }

  const tLK = req.evaporator_temp_c + 273.15;
  const tHK = Math.max(req.condenser_temp_c + 273.15, tLK + 5);
  const copCarnot = tLK / (tHK - tLK);
  const copActual = copCarnot * req.carnot_fraction;
  const wCompKw = req.cooling_load_kw / copActual;
  const qCondKw = req.cooling_load_kw + wCompKw;
  const tons = req.cooling_load_kw / 3.517;

  return {
    carnot_cop: Number(copCarnot.toFixed(2)),
    actual_cop: Number(copActual.toFixed(2)),
    compressor_power_kw: Number(wCompKw.toFixed(2)),
    condenser_heat_rejection_kw: Number(qCondKw.toFixed(2)),
    tons_of_refrigeration: Number(tons.toFixed(2)),
  };
}
