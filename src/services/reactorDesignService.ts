import { apiClient, FORCE_MOCKS } from './api';
import { ReactorDesignResult, ReactorPresetSpec } from '../types/reactorDesign';

const FALLBACK_PRESETS: ReactorPresetSpec[] = [
  {
    id: 'rx-etoac-saponification',
    name: 'Ethyl Acetate Saponification (Liquid 2nd-Order)',
    equation: 'CH3COOC2H5 + OH- -> CH3COO- + C2H5OH',
    reactionOrder: 2,
    aPreexp: 1.85e6,
    eaKjMol: 46.2,
    defaultTempK: 318.15,
    defaultCa0MolL: 1.2,
    defaultV0LS: 0.25,
    deltaHRxnKjMol: -52.4,
    cpMixJMolK: 185,
  },
];

export const reactorDesignService = {
  async listPresets(): Promise<ReactorPresetSpec[]> {
    if (FORCE_MOCKS) return FALLBACK_PRESETS;
    const res = await apiClient.get<any[]>('/chemistry/reactors/presets', FALLBACK_PRESETS);
    return (res.data || []).map((p) => ({
      id: p.id,
      name: p.name,
      equation: p.equation,
      reactionOrder: p.reaction_order ?? p.reactionOrder,
      aPreexp: p.a_preexp ?? p.aPreexp,
      eaKjMol: p.ea_kj_mol ?? p.eaKjMol,
      defaultTempK: p.default_temp_k ?? p.defaultTempK,
      defaultCa0MolL: p.default_ca0_mol_l ?? p.defaultCa0MolL,
      defaultV0LS: p.default_v0_l_s ?? p.defaultV0LS,
      deltaHRxnKjMol: p.delta_h_rxn_kj_mol ?? p.deltaHRxnKjMol,
      cpMixJMolK: p.cp_mix_j_mol_k ?? p.cpMixJMolK,
    }));
  },

  async sizeReactors(params: {
    presetId: string;
    temperatureK: number;
    ca0MolL: number;
    volumetricFlowLS: number;
    targetConversion: number;
    cstrTanksInSeries: number;
  }): Promise<ReactorDesignResult> {
    const fallback = {
      preset_id: params.presetId,
      reaction_name: FALLBACK_PRESETS[0].name,
      equation: FALLBACK_PRESETS[0].equation,
      reaction_order: 2,
      k_rate_constant: 0.0479,
      fa0_mol_s: 0.3,
      cstr_single_volume_l: 246.5,
      pfr_volume_l: 39.2,
      cstr_to_pfr_volume_ratio: 6.29,
      cstr_series_total_volume_l: 92.1,
      cstr_space_time_s: 986.0,
      pfr_space_time_s: 156.8,
      damkohler_pfr: 9.01,
      adiabatic_outlet_temp_k: 558.9,
      levenspiel_curve: [
        { conversion_x: 0, rate_mol_l_s: 0.069, fa0_over_rate_l: 4.35 },
        { conversion_x: 0.85, rate_mol_l_s: 0.00155, fa0_over_rate_l: 193.5 },
      ],
    };

    const res = await apiClient.post<any, any>(
      '/chemistry/reactors/design',
      {
        preset_id: params.presetId,
        temperature_k: params.temperatureK,
        ca0_mol_l: params.ca0MolL,
        volumetric_flow_l_s: params.volumetricFlowLS,
        target_conversion: params.targetConversion,
        cstr_tanks_in_series: params.cstrTanksInSeries,
      },
      fallback
    );

    const d = res.data;
    return {
      presetId: d.preset_id ?? d.presetId,
      reactionName: d.reaction_name ?? d.reactionName,
      equation: d.equation,
      reactionOrder: d.reaction_order ?? d.reactionOrder,
      kRateConstant: d.k_rate_constant ?? d.kRateConstant,
      fa0MolS: d.fa0_mol_s ?? d.fa0MolS,
      cstrSingleVolumeL: d.cstr_single_volume_l ?? d.cstrSingleVolumeL,
      pfrVolumeL: d.pfr_volume_l ?? d.pfrVolumeL,
      cstrToPfrVolumeRatio: d.cstr_to_pfr_volume_ratio ?? d.cstrToPfrVolumeRatio,
      cstrSeriesTotalVolumeL: d.cstr_series_total_volume_l ?? d.cstrSeriesTotalVolumeL,
      cstrSpaceTimeS: d.cstr_space_time_s ?? d.cstrSpaceTimeS,
      pfrSpaceTimeS: d.pfr_space_time_s ?? d.pfrSpaceTimeS,
      damkohlerPfr: d.damkohler_pfr ?? d.damkohlerPfr,
      adiabaticOutletTempK: d.adiabatic_outlet_temp_k ?? d.adiabaticOutletTempK,
      levenspielCurve: (d.levenspiel_curve ?? d.levenspielCurve ?? []).map((pt: any) => ({
        conversionX: pt.conversion_x ?? pt.conversionX,
        rateMolLS: pt.rate_mol_l_s ?? pt.rateMolLS,
        fa0OverRateL: pt.fa0_over_rate_l ?? pt.fa0OverRateL,
      })),
    };
  },
};
