import { describe, it, expect, vi, beforeEach } from 'vitest';
import { retrosynthesisService } from './retrosynthesisService';
import { apiClient } from './api';

describe('retrosynthesisService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches and maps synthesis target details', async () => {
    vi.spyOn(apiClient, 'get').mockResolvedValueOnce({
      data: {
        id: 'target-lidocaine',
        name: 'Lidocaine',
        formula: 'C14H22N2O',
        target_mw: 234.34,
        starting_feedstock_mw: 307.3,
        difficulty: 'Intermediate',
        description: 'Two-step amide synthesis.',
        step_count: 2,
        overall_yield_pct: 80.99,
        atom_economy_pct: 76.26,
        steps: [
          {
            step_number: 1,
            reaction_name: 'Acylation',
            forward_substrates: 'A + B',
            product: 'Intermediate',
            reagents: 'AcOH',
            yield_pct: 91,
          },
        ],
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const detail = await retrosynthesisService.getTargetDetail('target-lidocaine');
    expect(detail.overallYieldPct).toBe(80.99);
    expect(detail.steps[0].reactionName).toBe('Acylation');
  });

  it('audits protecting group orthogonality conditions', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        protecting_group: {
          id: 'pg-tbs',
          name: 'TBS',
          protects: 'Alcohol (-OH)',
          install_reagents: 'TBSCl',
          deprotect_reagents: 'TBAF',
          stable_strong_acid: false,
          stable_strong_base: true,
          stable_grignard: true,
          stable_lah: true,
          stable_pd_h2: true,
          stable_fluoride: false,
        },
        compatible: false,
        failed_conditions: ['strong_acid'],
        recommended_orthogonal_ids: ['pg-bn'],
        summary: 'TBS is labile to strong_acid.',
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const audit = await retrosynthesisService.checkProtectingGroup('pg-tbs', ['strong_acid']);
    expect(audit.compatible).toBe(false);
    expect(audit.recommendedOrthogonalIds).toContain('pg-bn');
  });
});
