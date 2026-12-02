import { describe, expect, it } from 'vitest';
import { dftBenchmarkService } from './dftBenchmarkService';

describe('dftBenchmarkService', () => {
  it('evaluates DFT functional + basis set benchmark via fallback', async () => {
    const funcs = await dftBenchmarkService.listFunctionals();
    const bases = await dftBenchmarkService.listBasisSets();
    expect(funcs.length).toBeGreaterThanOrEqual(3);
    expect(bases.length).toBeGreaterThanOrEqual(2);

    const res = await dftBenchmarkService.evaluate({
      functional_id: 'wb97xd',
      basis_set_id: 'def2-tzvp',
      target_property: 'thermochemistry',
      heavy_atom_count: 12,
      include_dispersion: true,
    });
    expect(res.predicted_mae_kcal).toBeGreaterThan(0);
    expect(res.ladder_comparison.length).toBeGreaterThanOrEqual(3);
  });
});
