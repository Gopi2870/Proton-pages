import { apiClient, FORCE_MOCKS } from './api';
import {
  GreenMetricsResult,
  GreenProcessBenchmark,
  GreenSolventProfile,
} from '../types/greenChemistry';

const FALLBACK_SOLVENT: GreenSolventProfile = {
  id: 'solv-etoac',
  name: 'Ethyl Acetate',
  formula: 'EtOAc',
  bpC: 77.1,
  safetyScore: 4,
  healthScore: 3,
  envScore: 3,
  tier: 'Recommended',
  greenerReplacement: 'Drop-in replacement for CH2Cl2 extractions',
};

function mapSolvent(s: any): GreenSolventProfile {
  return {
    id: s.id,
    name: s.name,
    formula: s.formula,
    bpC: s.bp_c ?? s.bpC,
    safetyScore: s.safety_score ?? s.safetyScore,
    healthScore: s.health_score ?? s.healthScore,
    envScore: s.env_score ?? s.envScore,
    tier: s.tier,
    greenerReplacement: s.greener_replacement ?? s.greenerReplacement,
  };
}

export const greenChemistryService = {
  async listSolvents(): Promise<GreenSolventProfile[]> {
    if (FORCE_MOCKS) return [FALLBACK_SOLVENT];
    const res = await apiClient.get<any[]>('/chemistry/green-chemistry/solvents', [FALLBACK_SOLVENT]);
    return (res.data || []).map(mapSolvent);
  },

  async listBenchmarks(): Promise<GreenProcessBenchmark[]> {
    if (FORCE_MOCKS) return [];
    const res = await apiClient.get<any[]>('/chemistry/green-chemistry/benchmarks', []);
    return (res.data || []).map((b) => ({
      id: b.id,
      name: b.name,
      productMassKg: b.product_mass_kg ?? b.productMassKg,
      reactantsMassKg: b.reactants_mass_kg ?? b.reactantsMassKg,
      stoichReactantsMwSum: b.stoich_reactants_mw_sum ?? b.stoichReactantsMwSum,
      productMw: b.product_mw ?? b.productMw,
      solventId: b.solvent_id ?? b.solventId,
      solventMassKg: b.solvent_mass_kg ?? b.solventMassKg,
      solventRecoveryFraction: b.solvent_recovery_fraction ?? b.solventRecoveryFraction,
      aqueousWasteKg: b.aqueous_waste_kg ?? b.aqueousWasteKg,
    }));
  },

  async evaluateProcess(params: {
    productMassKg: number;
    reactantsMassKg: number;
    stoichReactantsMwSum: number;
    productMw: number;
    solventId: string;
    solventMassKg: number;
    solventRecoveryFraction: number;
    aqueousWasteKg: number;
  }): Promise<GreenMetricsResult> {
    const fallback = {
      solvent: FALLBACK_SOLVENT,
      atom_economy_pct: 77.46,
      reaction_mass_efficiency_pct: 71.43,
      e_factor_net: 3.9,
      e_factor_no_recovery: 8.4,
      process_mass_intensity_pmi: 4.9,
      unrecovered_solvent_kg: 1.5,
      industry_sector_benchmark: 'Bulk Chemicals Benchmark (E < 5)',
      sustainability_rating: 'Excellent (Green Tier A)',
      recommendations: ['Process operates within preferred green chemistry metrics.'],
    };

    const res = await apiClient.post<any, any>(
      '/chemistry/green-chemistry/evaluate',
      {
        product_mass_kg: params.productMassKg,
        reactants_mass_kg: params.reactantsMassKg,
        stoich_reactants_mw_sum: params.stoichReactantsMwSum,
        product_mw: params.productMw,
        solvent_id: params.solventId,
        solvent_mass_kg: params.solventMassKg,
        solvent_recovery_fraction: params.solventRecoveryFraction,
        aqueous_waste_kg: params.aqueousWasteKg,
      },
      fallback
    );

    const d = res.data;
    return {
      solvent: mapSolvent(d.solvent),
      atomEconomyPct: d.atom_economy_pct ?? d.atomEconomyPct,
      reactionMassEfficiencyPct: d.reaction_mass_efficiency_pct ?? d.reactionMassEfficiencyPct,
      eFactorNet: d.e_factor_net ?? d.eFactorNet,
      eFactorNoRecovery: d.e_factor_no_recovery ?? d.eFactorNoRecovery,
      processMassIntensityPmi: d.process_mass_intensity_pmi ?? d.processMassIntensityPmi,
      unrecoveredSolventKg: d.unrecovered_solvent_kg ?? d.unrecoveredSolventKg,
      industrySectorBenchmark: d.industry_sector_benchmark ?? d.industrySectorBenchmark,
      sustainabilityRating: d.sustainability_rating ?? d.sustainabilityRating,
      recommendations: d.recommendations || [],
    };
  },
};
