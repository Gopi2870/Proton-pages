import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mineralogyLatticeService } from './mineralogyLatticeService';
import { apiClient } from './api';

describe('mineralogyLatticeService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('computes Kapustinskii lattice energy and Pauling radius-ratio geometry', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        formula_unit: 'MgO',
        cation: { id: 'sh-mg2', symbol: 'Mg2+', kind: 'cation', charge: 2, radius_pm: 72, hydration_dh_kj: -1921 },
        anion: { id: 'sh-o2', symbol: 'O^2-', kind: 'anion', charge: -2, radius_pm: 140, hydration_dh_kj: -1450 },
        stoich_m: 1,
        stoich_x: 1,
        interionic_distance_pm: 212,
        radius_ratio_rc_ra: 0.514,
        predicted_geometry: 'Octahedral (CN = 6, NaCl/Rutile-like)',
        kapustinskii_u_kj_mol: -3835.6,
        hydration_sum_kj_mol: -3371.0,
        estimated_enthalpy_solution_kj_mol: 464.6,
        dissolution_thermodynamics: 'Endothermic (Entropy-Driven or Sparingly Soluble)',
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const res = await mineralogyLatticeService.computeKapustinskii('sh-mg2', 'sh-o2');
    expect(res.formulaUnit).toBe('MgO');
    expect(res.kapustinskiiUKjMol).toBeLessThan(-3700);
    expect(res.predictedGeometry).toContain('Octahedral');
  });
});
