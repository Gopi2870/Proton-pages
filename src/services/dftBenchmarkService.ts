import type {
  BasisSetSpec,
  DftBenchmarkRequest,
  DftBenchmarkResponse,
  DftFunctionalSpec,
} from '../types/dftBenchmark';

const FALLBACK_FUNCTIONALS: DftFunctionalSpec[] = [
  {
    id: 'pbe',
    name: 'PBE',
    rung: 'GGA',
    hf_exchange_pct: 0.0,
    dispersion: 'D3(BJ) optional',
    mae_thermochem_kcal: 6.8,
    mae_barriers_kcal: 8.4,
    mae_nci_kcal: 3.1,
    cost_factor: 1.0,
    notes: 'Non-empirical GGA; fast baseline.',
  },
  {
    id: 'b3lyp',
    name: 'B3LYP',
    rung: 'Hybrid GGA',
    hf_exchange_pct: 20.0,
    dispersion: 'D3(BJ) recommended',
    mae_thermochem_kcal: 3.1,
    mae_barriers_kcal: 4.3,
    mae_nci_kcal: 1.9,
    cost_factor: 2.4,
    notes: 'Classic 3-parameter hybrid functional.',
  },
  {
    id: 'wb97xd',
    name: 'wB97X-D',
    rung: 'Range-Separated Hybrid',
    hf_exchange_pct: 22.2,
    dispersion: 'D2 empirical',
    mae_thermochem_kcal: 1.8,
    mae_barriers_kcal: 2.1,
    mae_nci_kcal: 0.85,
    cost_factor: 3.1,
    notes: 'Long-range corrected hybrid with dispersion.',
  },
];

const FALLBACK_BASIS_SETS: BasisSetSpec[] = [
  {
    id: '6-31g-dp',
    name: '6-31G(d,p)',
    zeta: 'Double-Zeta',
    polarization: 'd on heavy, p on H',
    diffuse: false,
    bsse_penalty_kcal: 2.1,
    cost_multiplier: 1.0,
  },
  {
    id: 'def2-tzvp',
    name: 'def2-TZVP',
    zeta: 'Triple-Zeta',
    polarization: 'Valence triple-zeta polarized',
    diffuse: false,
    bsse_penalty_kcal: 0.45,
    cost_multiplier: 4.2,
  },
];

export const dftBenchmarkService = {
  async listFunctionals(): Promise<DftFunctionalSpec[]> {
    try {
      const resp = await fetch('/api/v1/chemistry/dft-benchmark/functionals');
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const res = (await resp.json()) as { functionals: DftFunctionalSpec[] };
      return res.functionals;
    } catch {
      return FALLBACK_FUNCTIONALS;
    }
  },

  async listBasisSets(): Promise<BasisSetSpec[]> {
    try {
      const resp = await fetch('/api/v1/chemistry/dft-benchmark/basis-sets');
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const res = (await resp.json()) as { basis_sets: BasisSetSpec[] };
      return res.basis_sets;
    } catch {
      return FALLBACK_BASIS_SETS;
    }
  },

  async evaluate(req: DftBenchmarkRequest): Promise<DftBenchmarkResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/dft-benchmark/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as DftBenchmarkResponse;
    } catch {
      const func =
        FALLBACK_FUNCTIONALS.find((f) => f.id === req.functional_id) ?? FALLBACK_FUNCTIONALS[2];
      const basis =
        FALLBACK_BASIS_SETS.find((b) => b.id === req.basis_set_id) ?? FALLBACK_BASIS_SETS[1];
      const baseMae =
        req.target_property === 'barriers'
          ? func.mae_barriers_kcal
          : req.target_property === 'noncovalent'
            ? func.mae_nci_kcal
            : func.mae_thermochem_kcal;
      const bsse = Number(
        (basis.bsse_penalty_kcal * (req.target_property === 'noncovalent' ? 1.2 : 0.65)).toFixed(3)
      );
      const dispAdj = req.include_dispersion
        ? 0
        : req.target_property === 'noncovalent'
          ? 1.4
          : 0.45;
      const predictedMae = Number((baseMae + bsse + dispAdj).toFixed(3));
      const atomScale = Math.pow(req.heavy_atom_count / 12, 3);
      const relativeCost = Number((func.cost_factor * basis.cost_multiplier * atomScale).toFixed(2));
      return {
        functional: func,
        basis_set: basis,
        target_property: req.target_property,
        base_mae_kcal: baseMae,
        bsse_contribution_kcal: bsse,
        dispersion_adjustment_kcal: dispAdj,
        predicted_mae_kcal: predictedMae,
        relative_compute_cost: relativeCost,
        accuracy_tier:
          predictedMae <= 2.5
            ? 'Chemical Accuracy (<= 2.5 kcal/mol)'
            : predictedMae <= 4.5
              ? 'Quantitative Semi-Benchmark'
              : 'Qualitative / Screening',
        recommendation: `${func.name}/${basis.name} achieves ${predictedMae.toFixed(2)} kcal/mol predicted MAE.`,
        ladder_comparison: FALLBACK_FUNCTIONALS.map((f) => ({
          functional_id: f.id,
          functional_name: f.name,
          rung: f.rung,
          effective_mae_kcal: Number((f.mae_thermochem_kcal + bsse + dispAdj).toFixed(3)),
          relative_cost: Number((f.cost_factor * basis.cost_multiplier * atomScale).toFixed(2)),
        })),
      };
    }
  },
};
