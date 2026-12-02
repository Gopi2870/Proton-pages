import type { HeatExchangerRequest, HeatExchangerResponse } from '../types/heatExchanger';

export const heatExchangerService = {
  async design(req: HeatExchangerRequest): Promise<HeatExchangerResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/heat-exchanger/design', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as HeatExchangerResponse;
    } catch {
      const cMin = Math.min(req.c_hot_w_k, req.c_cold_w_k);
      const cMax = Math.max(req.c_hot_w_k, req.c_cold_w_k);
      const cr = cMin / cMax;
      const ntu = (req.u_w_m2k * req.area_m2) / cMin;
      const eff =
        req.flow_arrangement === 'counterflow'
          ? (1 - Math.exp(-ntu * (1 - cr))) / (1 - cr * Math.exp(-ntu * (1 - cr)))
          : (1 - Math.exp(-ntu * (1 + cr))) / (1 + cr);
      const qW = eff * cMin * (req.t_hot_in_k - req.t_cold_in_k);
      const tHotOut = req.t_hot_in_k - qW / req.c_hot_w_k;
      const tColdOut = req.t_cold_in_k + qW / req.c_cold_w_k;
      return {
        flow_arrangement: req.flow_arrangement,
        q_duty_kw: Number((qW / 1000).toFixed(2)),
        t_hot_out_k: Number(tHotOut.toFixed(2)),
        t_cold_out_k: Number(tColdOut.toFixed(2)),
        lmtd_k: Number(((req.t_hot_in_k - tColdOut + (tHotOut - req.t_cold_in_k)) / 2).toFixed(2)),
        ntu: Number(ntu.toFixed(3)),
        c_ratio: Number(cr.toFixed(3)),
        effectiveness: Number(eff.toFixed(4)),
      };
    }
  },
};
