import { apiClient, FORCE_MOCKS } from './api';
import { EdtaTitrationResult, MetalEdtaSpec } from '../types/edtaChelometry';

const FALLBACK_METAL: MetalEdtaSpec = {
  id: 'edta-ca2',
  metalIon: 'Ca2+',
  name: 'Calcium(II) (Water Hardness)',
  charge: 2,
  logKf: 10.65,
  recommendedPh: 12.0,
  indicator: 'Patton-Reeders / Calcon (pH 12)',
  notes: 'Water hardness determination.',
};

function mapMetal(m: any): MetalEdtaSpec {
  return {
    id: m.id,
    metalIon: m.metal_ion ?? m.metalIon,
    name: m.name,
    charge: m.charge,
    logKf: m.log_kf ?? m.logKf,
    recommendedPh: m.recommended_ph ?? m.recommendedPh,
    indicator: m.indicator,
    notes: m.notes,
  };
}

export const edtaChelometryService = {
  async listMetals(): Promise<MetalEdtaSpec[]> {
    if (FORCE_MOCKS) return [FALLBACK_METAL];
    const res = await apiClient.get<any[]>('/chemistry/chelometry/metals', [FALLBACK_METAL]);
    return (res.data || []).map(mapMetal);
  },

  async simulate(params: {
    metalId: string;
    ph: number;
    metalConcM: number;
    analyteVolumeMl: number;
    edtaTitrantM: number;
  }): Promise<EdtaTitrationResult> {
    const fallback = {
      metal: FALLBACK_METAL,
      ph: params.ph,
      alpha_y4_fraction: 0.302,
      log_kf_conditional: 10.13,
      kf_conditional: 1.35e10,
      equivalence_volume_ml: 50.0,
      pm_at_equivalence: 6.21,
      quantitative_endpoint_feasible: true,
      minimum_ph_estimate: 7.45,
      titration_curve: [
        { volume_edta_ml: 0, pm_value: 2.0, free_metal_m: 0.01 },
        { volume_edta_ml: 50, pm_value: 6.21, free_metal_m: 6.1e-7 },
        { volume_edta_ml: 70, pm_value: 9.73, free_metal_m: 1.86e-10 },
      ],
    };

    const res = await apiClient.post<any, any>(
      '/chemistry/chelometry/simulate',
      {
        metal_id: params.metalId,
        ph: params.ph,
        metal_conc_m: params.metalConcM,
        analyte_volume_ml: params.analyteVolumeMl,
        edta_titrant_m: params.edtaTitrantM,
      },
      fallback
    );

    const d = res.data;
    return {
      metal: mapMetal(d.metal),
      ph: d.ph,
      alphaY4Fraction: d.alpha_y4_fraction ?? d.alphaY4Fraction,
      logKfConditional: d.log_kf_conditional ?? d.logKfConditional,
      kfConditional: d.kf_conditional ?? d.kfConditional,
      equivalenceVolumeMl: d.equivalence_volume_ml ?? d.equivalenceVolumeMl,
      pmAtEquivalence: d.pm_at_equivalence ?? d.pmAtEquivalence,
      quantitativeEndpointFeasible: Boolean(
        d.quantitative_endpoint_feasible ?? d.quantitativeEndpointFeasible
      ),
      minimumPhEstimate: d.minimum_ph_estimate ?? d.minimumPhEstimate,
      titrationCurve: (d.titration_curve ?? d.titrationCurve ?? []).map((pt: any) => ({
        volumeEdtaMl: pt.volume_edta_ml ?? pt.volumeEdtaMl,
        pmValue: pt.pm_value ?? pt.pmValue,
        freeMetalM: pt.free_metal_m ?? pt.freeMetalM,
      })),
    };
  },
};
