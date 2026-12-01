import { apiClient, FORCE_MOCKS } from './api';
import {
  EnzymeKineticsResult,
  EnzymePresetSpec,
  InhibitorMode,
} from '../types/enzymeKinetics';

const FALLBACK_ENZYME: EnzymePresetSpec = {
  id: 'enz-chymotrypsin',
  name: 'alpha-Chymotrypsin (Serine Protease Triad)',
  ecNumber: 'EC 3.4.21.1',
  reaction: 'N-Acetyl-L-Phe-p-NA + H2O -> Products',
  substrateName: 'Ac-Phe-pNA',
  kcatPerS: 0.14,
  kmMm: 0.066,
  hillN: 1.0,
  ksiMm: null,
  defaultEnzymeNm: 250.0,
  defaultKiMm: 0.02,
  notes: 'Classic covalent catalysis.',
};

function mapPreset(e: any): EnzymePresetSpec {
  return {
    id: e.id,
    name: e.name,
    ecNumber: e.ec_number ?? e.ecNumber,
    reaction: e.reaction,
    substrateName: e.substrate_name ?? e.substrateName,
    kcatPerS: e.kcat_per_s ?? e.kcatPerS,
    kmMm: e.km_mm ?? e.kmMm,
    hillN: e.hill_n ?? e.hillN,
    ksiMm: e.ksi_mm ?? e.ksiMm ?? null,
    defaultEnzymeNm: e.default_enzyme_nm ?? e.defaultEnzymeNm,
    defaultKiMm: e.default_ki_mm ?? e.defaultKiMm,
    notes: e.notes,
  };
}

export const enzymeKineticsService = {
  async listPresets(): Promise<EnzymePresetSpec[]> {
    if (FORCE_MOCKS) return [FALLBACK_ENZYME];
    const res = await apiClient.get<any[]>('/chemistry/enzymes/presets', [FALLBACK_ENZYME]);
    return (res.data || []).map(mapPreset);
  },

  async simulate(params: {
    enzymeId: string;
    enzymeConcNm: number;
    maxSubstrateMm: number;
    inhibitorMode: InhibitorMode;
    inhibitorConcMm: number;
    kIcMm: number;
    kIuMm: number;
  }): Promise<EnzymeKineticsResult> {
    const fallback = {
      enzyme: FALLBACK_ENZYME,
      inhibitor_mode: params.inhibitorMode,
      vmax_true_um_s: 0.035,
      vmax_apparent_um_s: 0.035,
      km_apparent_mm: 0.066,
      catalytic_efficiency_m_inv_s: 2121.2,
      lineweaver_slope: 1.88,
      lineweaver_y_intercept: 28.57,
      saturation_curve: [
        { substrate_mm: 0, velocity_um_s: 0, uninhibited_um_s: 0, inv_substrate_mm: null, inv_velocity: null },
        { substrate_mm: 0.5, velocity_um_s: 0.031, uninhibited_um_s: 0.031, inv_substrate_mm: 2, inv_velocity: 32.3 },
      ],
      progress_curve: [
        { time_s: 0, substrate_mm: 0.5, product_mm: 0 },
        { time_s: 60, substrate_mm: 0.05, product_mm: 0.45 },
      ],
    };

    const res = await apiClient.post<any, any>(
      '/chemistry/enzymes/simulate',
      {
        enzyme_id: params.enzymeId,
        enzyme_conc_nm: params.enzymeConcNm,
        max_substrate_mm: params.maxSubstrateMm,
        inhibitor_mode: params.inhibitorMode,
        inhibitor_conc_mm: params.inhibitorConcMm,
        k_ic_mm: params.kIcMm,
        k_iu_mm: params.kIuMm,
      },
      fallback
    );

    const d = res.data;
    return {
      enzyme: mapPreset(d.enzyme),
      inhibitorMode: (d.inhibitor_mode ?? d.inhibitorMode) as InhibitorMode,
      vmaxTrueUmS: d.vmax_true_um_s ?? d.vmaxTrueUmS,
      vmaxApparentUmS: d.vmax_apparent_um_s ?? d.vmaxApparentUmS,
      kmApparentMm: d.km_apparent_mm ?? d.kmApparentMm,
      catalyticEfficiencyMInvS: d.catalytic_efficiency_m_inv_s ?? d.catalyticEfficiencyMInvS,
      lineweaverSlope: d.lineweaver_slope ?? d.lineweaverSlope ?? null,
      lineweaverYIntercept: d.lineweaver_y_intercept ?? d.lineweaverYIntercept,
      saturationCurve: (d.saturation_curve ?? d.saturationCurve ?? []).map((p: any) => ({
        substrateMm: p.substrate_mm ?? p.substrateMm,
        velocityUmS: p.velocity_um_s ?? p.velocityUmS,
        uninhibitedUmS: p.uninhibited_um_s ?? p.uninhibitedUmS,
        invSubstrateMm: p.inv_substrate_mm ?? p.invSubstrateMm ?? null,
        invVelocity: p.inv_velocity ?? p.invVelocity ?? null,
      })),
      progressCurve: (d.progress_curve ?? d.progressCurve ?? []).map((p: any) => ({
        timeS: p.time_s ?? p.timeS,
        substrateMm: p.substrate_mm ?? p.substrateMm,
        productMm: p.product_mm ?? p.productMm,
      })),
    };
  },
};
