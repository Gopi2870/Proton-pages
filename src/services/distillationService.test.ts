import { describe, it, expect, vi, beforeEach } from 'vitest';
import { distillationService } from './distillationService';
import { apiClient } from './api';

describe('distillationService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('maps McCabe-Thiele stage calculations and VLE points', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        preset_id: 'mix-benzene-toluene',
        mixture_name: 'Benzene / Toluene',
        light_key_name: 'Benzene',
        heavy_key_name: 'Toluene',
        pressure_mmhg: 760,
        avg_relative_volatility: 2.48,
        r_min_pinch: 1.54,
        actual_reflux_ratio: 2.4,
        theoretical_stages: 11,
        actual_stages_murphree: 14,
        optimal_feed_stage: 6,
        distillate_fraction_d_over_f: 0.4494,
        vle_curve: [{ x_liquid: 0.5, y_vapor: 0.712, temp_c: 92.1, alpha_relative: 2.47 }],
        stage_staircase: [{ x: 0.94, y: 0.94 }],
        rectifying_line: [{ x: 0.45, y: 0.61 }, { x: 0.94, y: 0.94 }],
        stripping_line: [{ x: 0.05, y: 0.05 }, { x: 0.45, y: 0.61 }],
        q_intersection: { x: 0.45, y: 0.61 },
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const res = await distillationService.designColumn({
      presetId: 'mix-benzene-toluene',
      pressureMmhg: 760,
      zFeed: 0.45,
      xDistillate: 0.94,
      xBottoms: 0.05,
      qFeed: 1.0,
      refluxRatio: 2.4,
      murphreeEfficiency: 0.8,
    });
    expect(res.theoreticalStages).toBe(11);
    expect(res.vleCurve[0].yVapor).toBe(0.712);
    expect(res.optimalFeedStage).toBe(6);
  });
});
