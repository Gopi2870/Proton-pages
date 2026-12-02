import { apiClient, FORCE_MOCKS } from './api';
import { PvMaterialSpec, PvSimulationResult } from '../types/photovoltaics';

const FALLBACK_PV: PvMaterialSpec = {
  id: 'pv-gaas',
  name: 'Gallium Arsenide (GaAs)',
  formula: 'GaAs',
  bandgapEv: 1.42,
  recordPcePct: 29.1,
  idealityN: 1.05,
  eqeAvg: 0.97,
  notes: 'Direct bandgap near single-junction Shockley-Queisser optimum.',
};

function mapMat(m: any): PvMaterialSpec {
  return {
    id: m.id,
    name: m.name,
    formula: m.formula,
    bandgapEv: m.bandgap_ev ?? m.bandgapEv,
    recordPcePct: m.record_pce_pct ?? m.recordPcePct,
    idealityN: m.ideality_n ?? m.idealityN,
    eqeAvg: m.eqe_avg ?? m.eqeAvg,
    notes: m.notes,
  };
}

export const photovoltaicsService = {
  async listMaterials(): Promise<PvMaterialSpec[]> {
    if (FORCE_MOCKS) return [FALLBACK_PV];
    const res = await apiClient.get<any[]>('/chemistry/photovoltaics/materials', [FALLBACK_PV]);
    return (res.data || []).map(mapMat);
  },

  async simulate(params: {
    materialId: string;
    temperatureK: number;
    suns: number;
  }): Promise<PvSimulationResult> {
    const fallback = {
      material: FALLBACK_PV,
      bandgap_used_ev: 1.42,
      temperature_k: params.temperatureK,
      suns: params.suns,
      jsc_ma_cm2: 32.1,
      voc_v: 1.15,
      fill_factor_pct: 89.2,
      pce_pct: 32.9,
      sq_theoretical_limit_pct: 33.4,
      jv_curve: [
        { voltage_v: 0, current_density_ma_cm2: 32.1, power_mw_cm2: 0 },
        { voltage_v: 1.0, current_density_ma_cm2: 30.8, power_mw_cm2: 30.8 },
      ],
      sq_curve: [
        { bandgap_ev: 1.1, sq_limit_pct: 32.1 },
        { bandgap_ev: 1.4, sq_limit_pct: 33.4 },
      ],
    };

    const res = await apiClient.post<any, any>(
      '/chemistry/photovoltaics/simulate',
      {
        material_id: params.materialId,
        temperature_k: params.temperatureK,
        suns: params.suns,
      },
      fallback
    );

    const d = res.data;
    return {
      material: mapMat(d.material),
      bandgapUsedEv: d.bandgap_used_ev ?? d.bandgapUsedEv,
      temperatureK: d.temperature_k ?? d.temperatureK,
      suns: d.suns,
      jscMaCm2: d.jsc_ma_cm2 ?? d.jscMaCm2,
      vocV: d.voc_v ?? d.vocV,
      fillFactorPct: d.fill_factor_pct ?? d.fillFactorPct,
      pcePct: d.pce_pct ?? d.pcePct,
      sqTheoreticalLimitPct: d.sq_theoretical_limit_pct ?? d.sqTheoreticalLimitPct,
      jvCurve: (d.jv_curve ?? d.jvCurve ?? []).map((p: any) => ({
        voltageV: p.voltage_v ?? p.voltageV,
        currentDensityMaCm2: p.current_density_ma_cm2 ?? p.currentDensityMaCm2,
        powerMwCm2: p.power_mw_cm2 ?? p.powerMwCm2,
      })),
      sqCurve: (d.sq_curve ?? d.sqCurve ?? []).map((s: any) => ({
        bandgapEv: s.bandgap_ev ?? s.bandgapEv,
        sqLimitPct: s.sq_limit_pct ?? s.sqLimitPct,
      })),
    };
  },
};
