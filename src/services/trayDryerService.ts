import type {
  DryingCurvePoint,
  TrayDryerRequest,
  TrayDryerResponse,
} from '../types/trayDryer';

export function simulateTrayDryerFallback(req: TrayDryerRequest): TrayDryerResponse {
  const ws = req.dry_solid_mass_kg;
  const area = req.drying_area_m2;
  const nc = req.constant_rate_nc_kg_m2_h;
  const x0 = req.initial_moisture_x0;
  const xc = Math.min(x0 - 0.01, req.critical_moisture_xc);
  const xStar = Math.min(xc - 0.01, req.equilibrium_moisture_xstar);
  const xf = Math.max(xStar + 0.005, Math.min(xc, req.final_moisture_xf));

  const tConst = (ws * (x0 - xc)) / (area * nc);
  const tFall = ((ws * (xc - xStar)) / (area * nc)) * Math.log((xc - xStar) / (xf - xStar));
  const tTotal = tConst + tFall;
  const waterKg = ws * (x0 - xf);

  const curve: DryingCurvePoint[] = [];
  const steps = 12;
  for (let i = 0; i <= steps; i += 1) {
    const tI = (tTotal * i) / steps;
    let xI = x0;
    let rI = nc;
    if (tI <= tConst) {
      xI = x0 - ((area * nc) / ws) * tI;
    } else {
      const dtF = tI - tConst;
      xI = xStar + (xc - xStar) * Math.exp(-(area * nc * dtF) / (ws * (xc - xStar)));
      rI = nc * ((xI - xStar) / (xc - xStar));
    }
    curve.push({
      time_h: Number(tI.toFixed(3)),
      moisture_x: Number(xI.toFixed(4)),
      drying_rate_kg_m2_h: Number(rI.toFixed(3)),
    });
  }

  return {
    constant_rate_time_h: Number(tConst.toFixed(3)),
    falling_rate_time_h: Number(tFall.toFixed(3)),
    total_drying_time_h: Number(tTotal.toFixed(3)),
    water_removed_kg: Number(waterKg.toFixed(2)),
    curve,
  };
}

export const trayDryerService = {
  async simulate(req: TrayDryerRequest): Promise<TrayDryerResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/tray-dryer/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as TrayDryerResponse;
    } catch {
      return simulateTrayDryerFallback(req);
    }
  },
};
