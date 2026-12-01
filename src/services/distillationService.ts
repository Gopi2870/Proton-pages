import { apiClient, FORCE_MOCKS } from './api';
import { BinaryColumnPreset, DistillationDesignResult } from '../types/distillation';

const FALLBACK_PRESETS: BinaryColumnPreset[] = [
  {
    id: 'mix-benzene-toluene',
    name: 'Benzene / Toluene (Classic Ideal Aromatics)',
    lightKeyId: 'comp-benzene',
    heavyKeyId: 'comp-toluene',
    margulesA12: 0,
    margulesA21: 0,
    defaultZf: 0.45,
    defaultXd: 0.94,
    defaultXw: 0.05,
    defaultRefluxRatio: 2.4,
  },
];

const mapPts = (arr: any[]) => (arr || []).map((p: any) => ({ x: p.x, y: p.y }));

export const distillationService = {
  async listPresets(): Promise<BinaryColumnPreset[]> {
    if (FORCE_MOCKS) return FALLBACK_PRESETS;
    const res = await apiClient.get<any[]>('/chemistry/distillation/presets', FALLBACK_PRESETS);
    return (res.data || []).map((p) => ({
      id: p.id,
      name: p.name,
      lightKeyId: p.light_key_id ?? p.lightKeyId,
      heavyKeyId: p.heavy_key_id ?? p.heavyKeyId,
      margulesA12: p.margules_a12 ?? p.margulesA12,
      margulesA21: p.margules_a21 ?? p.margulesA21,
      defaultZf: p.default_zf ?? p.defaultZf,
      defaultXd: p.default_xd ?? p.defaultXd,
      defaultXw: p.default_xw ?? p.defaultXw,
      defaultRefluxRatio: p.default_reflux_ratio ?? p.defaultRefluxRatio,
    }));
  },

  async designColumn(params: {
    presetId: string;
    pressureMmhg: number;
    zFeed: number;
    xDistillate: number;
    xBottoms: number;
    qFeed: number;
    refluxRatio: number;
    murphreeEfficiency: number;
  }): Promise<DistillationDesignResult> {
    const fallback = {
      preset_id: params.presetId,
      mixture_name: FALLBACK_PRESETS[0].name,
      light_key_name: 'Benzene',
      heavy_key_name: 'Toluene',
      pressure_mmhg: params.pressureMmhg,
      avg_relative_volatility: 2.46,
      r_min_pinch: 1.56,
      actual_reflux_ratio: params.refluxRatio,
      theoretical_stages: 11,
      actual_stages_murphree: 14,
      optimal_feed_stage: 6,
      distillate_fraction_d_over_f: 0.4494,
      vle_curve: [
        { x_liquid: 0, y_vapor: 0, temp_c: 110.6, alpha_relative: 2.4 },
        { x_liquid: 0.5, y_vapor: 0.71, temp_c: 92.0, alpha_relative: 2.45 },
        { x_liquid: 1, y_vapor: 1, temp_c: 80.1, alpha_relative: 2.5 },
      ],
      stage_staircase: [
        { x: 0.94, y: 0.94 },
        { x: 0.86, y: 0.94 },
        { x: 0.05, y: 0.05 },
      ],
      rectifying_line: [
        { x: 0.45, y: 0.61 },
        { x: 0.94, y: 0.94 },
      ],
      stripping_line: [
        { x: 0.05, y: 0.05 },
        { x: 0.45, y: 0.61 },
      ],
      q_intersection: { x: 0.45, y: 0.61 },
    };

    const res = await apiClient.post<any, any>(
      '/chemistry/distillation/mccabe-thiele',
      {
        preset_id: params.presetId,
        pressure_mmhg: params.pressureMmhg,
        z_feed: params.zFeed,
        x_distillate: params.xDistillate,
        x_bottoms: params.xBottoms,
        q_feed: params.qFeed,
        reflux_ratio: params.refluxRatio,
        murphree_efficiency: params.murphreeEfficiency,
      },
      fallback
    );
    const d = res.data;
    return {
      presetId: d.preset_id ?? d.presetId,
      mixtureName: d.mixture_name ?? d.mixtureName,
      lightKeyName: d.light_key_name ?? d.lightKeyName,
      heavyKeyName: d.heavy_key_name ?? d.heavyKeyName,
      pressureMmhg: d.pressure_mmhg ?? d.pressureMmhg,
      avgRelativeVolatility: d.avg_relative_volatility ?? d.avgRelativeVolatility,
      rMinPinch: d.r_min_pinch ?? d.rMinPinch,
      actualRefluxRatio: d.actual_reflux_ratio ?? d.actualRefluxRatio,
      theoreticalStages: d.theoretical_stages ?? d.theoreticalStages,
      actualStagesMurphree: d.actual_stages_murphree ?? d.actualStagesMurphree,
      optimalFeedStage: d.optimal_feed_stage ?? d.optimalFeedStage,
      distillateFractionDOverF: d.distillate_fraction_d_over_f ?? d.distillateFractionDOverF,
      vleCurve: (d.vle_curve ?? d.vleCurve ?? []).map((p: any) => ({
        xLiquid: p.x_liquid ?? p.xLiquid,
        yVapor: p.y_vapor ?? p.yVapor,
        tempC: p.temp_c ?? p.tempC,
        alphaRelative: p.alpha_relative ?? p.alphaRelative,
      })),
      stageStaircase: mapPts(d.stage_staircase ?? d.stageStaircase),
      rectifyingLine: mapPts(d.rectifying_line ?? d.rectifyingLine),
      strippingLine: mapPts(d.stripping_line ?? d.strippingLine),
      qIntersection: d.q_intersection ?? d.qIntersection,
    };
  },
};
