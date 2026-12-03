import { describe, it, expect } from 'vitest';
import { simulateFlotation } from './flotationService';

describe('flotationService', () => {
  it('computes bank recovery and enrichment ratio', async () => {
    const res = await simulateFlotation({
      rate_constant_min_inv: 0.45,
      residence_time_min: 4.0,
      num_cells_in_series: 4,
      max_recovery_fraction: 0.92,
      feed_grade_pct: 1.5,
    });
    expect(res.bank_recovery_fraction).toBeGreaterThan(res.single_cell_recovery);
    expect(res.enrichment_ratio).toBeGreaterThan(1);
  });
});
