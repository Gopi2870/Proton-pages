import { describe, it, expect } from 'vitest';
import { simulateBatchDistillation } from './batchDistillationService';

describe('batchDistillationService', () => {
  it('computes Rayleigh distillate and residue moles', async () => {
    const res = await simulateBatchDistillation({
      initial_charge_mol: 100,
      initial_mole_fraction: 0.5,
      final_mole_fraction: 0.15,
      relative_volatility: 2.5,
    });
    expect(res.distillate_moles).toBeGreaterThan(0);
    expect(res.residue_moles).toBeLessThan(100);
    expect(res.avg_distillate_mole_fraction).toBeGreaterThan(0.5);
  });
});
