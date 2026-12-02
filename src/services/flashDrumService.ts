import type {
  FlashComponentResult,
  FlashDrumRequest,
  FlashDrumResponse,
} from '../types/flashDrum';

export function simulateFlashDrumFallback(req: FlashDrumRequest): FlashDrumResponse {
  const totalZ = req.components.reduce((acc, c) => acc + c.z_feed, 0);
  const comps = req.components.map((c) => ({
    name: c.name,
    z: c.z_feed / totalZ,
    k: c.k_value,
  }));

  const f0 = comps.reduce((acc, c) => acc + c.z * (c.k - 1.0), 0);
  const f1 = comps.reduce((acc, c) => acc + (c.z * (c.k - 1.0)) / c.k, 0);

  let psi = 0.5;
  let state = 'Two-Phase VLE';

  if (f0 <= 0.0) {
    psi = 0.0;
    state = 'Subcooled Liquid';
  } else if (f1 >= 0.0) {
    psi = 1.0;
    state = 'Superheated Vapor';
  } else {
    for (let iter = 0; iter < 30; iter += 1) {
      let fVal = 0;
      let dfVal = 0;
      for (const c of comps) {
        const denom = 1.0 + psi * (c.k - 1.0);
        fVal += (c.z * (c.k - 1.0)) / denom;
        dfVal -= (c.z * Math.pow(c.k - 1.0, 2)) / (denom * denom);
      }
      if (Math.abs(dfVal) < 1e-12) break;
      psi = Math.max(0.0, Math.min(1.0, psi - fVal / dfVal));
      if (Math.abs(fVal) < 1e-8) break;
    }
  }

  const components: FlashComponentResult[] = comps.map((c) => {
    const xI = c.z / (1.0 + psi * (c.k - 1.0));
    const yI = c.k * xI;
    return {
      name: c.name,
      z_feed: Number(c.z.toFixed(4)),
      k_value: Number(c.k.toFixed(3)),
      x_liquid: Number(xI.toFixed(4)),
      y_vapor: Number(yI.toFixed(4)),
    };
  });

  return {
    vapor_fraction_v_f: Number(psi.toFixed(5)),
    vapor_flow_mol_s: Number((req.feed_flow_mol_s * psi).toFixed(2)),
    liquid_flow_mol_s: Number((req.feed_flow_mol_s * (1.0 - psi)).toFixed(2)),
    phase_state: state,
    components,
  };
}

export const flashDrumService = {
  async simulate(req: FlashDrumRequest): Promise<FlashDrumResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/flash-drum/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as FlashDrumResponse;
    } catch {
      return simulateFlashDrumFallback(req);
    }
  },
};
