import { describe, it, expect, vi, beforeEach } from 'vitest';
import { edtaChelometryService } from './edtaChelometryService';
import { apiClient } from './api';

describe('edtaChelometryService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('maps conditional stability constant and sigmoidal pM titration points', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        metal: {
          id: 'edta-mg2',
          metal_ion: 'Mg2+',
          name: 'Magnesium(II)',
          charge: 2,
          log_kf: 8.79,
          recommended_ph: 10.0,
          indicator: 'Calmagite',
          notes: 'Requires basic buffer',
        },
        ph: 10.0,
        alpha_y4_fraction: 0.302,
        log_kf_conditional: 8.27,
        kf_conditional: 1.86e8,
        equivalence_volume_ml: 50.0,
        pm_at_equivalence: 5.28,
        quantitative_endpoint_feasible: true,
        minimum_ph_estimate: 8.15,
        titration_curve: [
          { volume_edta_ml: 0, pm_value: 2.0, free_metal_m: 0.01 },
          { volume_edta_ml: 50, pm_value: 5.28, free_metal_m: 5.2e-6 },
        ],
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const res = await edtaChelometryService.simulate({
      metalId: 'edta-mg2',
      ph: 10.0,
      metalConcM: 0.01,
      analyteVolumeMl: 50,
      edtaTitrantM: 0.01,
    });
    expect(res.quantitativeEndpointFeasible).toBe(true);
    expect(res.logKfConditional).toBe(8.27);
    expect(res.titrationCurve[1].pmValue).toBe(5.28);
  });
});
