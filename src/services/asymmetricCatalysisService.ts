import { apiClient, FORCE_MOCKS } from './api';
import {
  AsymmetricAnalysisResult,
  AsymmetricCatalystSpec,
} from '../types/asymmetricCatalysis';

const FALLBACK_CATALYSTS: AsymmetricCatalystSpec[] = [
  {
    id: 'cat-noyori-binap',
    name: 'Noyori (R)-BINAP-Ru(II) Hydrogenation',
    reactionType: 'Asymmetric Ketone Hydrogenation',
    catalystSystem: '[(R)-BINAP]Ru(OAc)2 / H2',
    substrate: 'Methyl 3-oxobutanoate',
    majorProduct: 'Methyl (R)-3-hydroxybutanoate',
    deltaDeltaGKjMol: 13.5,
    defaultTempK: 303.15,
    nleBehavior: 'linear',
    kaganGFactor: 0.0,
    chiralColumn: 'Chiralcel OB-H (Hexane/i-PrOH 95:5)',
    tMajorMin: 8.4,
    tMinorMin: 10.1,
  },
];

function mapCatalyst(c: any): AsymmetricCatalystSpec {
  return {
    id: c.id,
    name: c.name,
    reactionType: c.reaction_type ?? c.reactionType,
    catalystSystem: c.catalyst_system ?? c.catalystSystem,
    substrate: c.substrate,
    majorProduct: c.major_product ?? c.majorProduct,
    deltaDeltaGKjMol: c.delta_delta_g_kj_mol ?? c.deltaDeltaGKjMol,
    defaultTempK: c.default_temp_k ?? c.defaultTempK,
    nleBehavior: c.nle_behavior ?? c.nleBehavior,
    kaganGFactor: c.kagan_g_factor ?? c.kaganGFactor,
    chiralColumn: c.chiral_column ?? c.chiralColumn,
    tMajorMin: c.t_major_min ?? c.tMajorMin,
    tMinorMin: c.t_minor_min ?? c.tMinorMin,
  };
}

export const asymmetricCatalysisService = {
  async listCatalysts(): Promise<AsymmetricCatalystSpec[]> {
    if (FORCE_MOCKS) return FALLBACK_CATALYSTS;
    const res = await apiClient.get<any[]>(
      '/chemistry/asymmetric-catalysis/catalysts',
      FALLBACK_CATALYSTS
    );
    return (res.data || []).map(mapCatalyst);
  },

  async analyze(params: {
    catalystId: string;
    temperatureK: number;
    catalystEePct: number;
    deltaDeltaGOverrideKjMol?: number;
  }): Promise<AsymmetricAnalysisResult> {
    const fallback = {
      catalyst: FALLBACK_CATALYSTS[0],
      temperature_k: params.temperatureK,
      delta_delta_g_used_kj_mol: 13.5,
      enantiomeric_ratio_max: 211.8,
      enantiomeric_excess_pct: 99.06,
      major_enantiomer_pct: 99.53,
      minor_enantiomer_pct: 0.47,
      hplc_resolution_rs: 1.77,
      hplc_chromatogram: [
        { time_min: 7.0, uv_signal_mau: 2.0 },
        { time_min: 8.4, uv_signal_mau: 179.0 },
        { time_min: 10.1, uv_signal_mau: 0.8 },
      ],
      nle_curve: [
        { catalyst_ee_pct: 0, product_ee_pct: 0, linear_reference_pct: 0 },
        { catalyst_ee_pct: 100, product_ee_pct: 99.06, linear_reference_pct: 99.06 },
      ],
    };

    const res = await apiClient.post<any, any>(
      '/chemistry/asymmetric-catalysis/analyze',
      {
        catalyst_id: params.catalystId,
        temperature_k: params.temperatureK,
        catalyst_ee_pct: params.catalystEePct,
        delta_delta_g_override_kj_mol: params.deltaDeltaGOverrideKjMol ?? null,
      },
      fallback
    );

    const d = res.data;
    return {
      catalyst: mapCatalyst(d.catalyst),
      temperatureK: d.temperature_k ?? d.temperatureK,
      deltaDeltaGUsedKjMol: d.delta_delta_g_used_kj_mol ?? d.deltaDeltaGUsedKjMol,
      enantiomericRatioMax: d.enantiomeric_ratio_max ?? d.enantiomericRatioMax,
      enantiomericExcessPct: d.enantiomeric_excess_pct ?? d.enantiomericExcessPct,
      majorEnantiomerPct: d.major_enantiomer_pct ?? d.majorEnantiomerPct,
      minorEnantiomerPct: d.minor_enantiomer_pct ?? d.minorEnantiomerPct,
      hplcResolutionRs: d.hplc_resolution_rs ?? d.hplcResolutionRs,
      hplcChromatogram: (d.hplc_chromatogram ?? d.hplcChromatogram ?? []).map((p: any) => ({
        timeMin: p.time_min ?? p.timeMin,
        uvSignalMau: p.uv_signal_mau ?? p.uvSignalMau,
      })),
      nleCurve: (d.nle_curve ?? d.nleCurve ?? []).map((n: any) => ({
        catalystEePct: n.catalyst_ee_pct ?? n.catalystEePct,
        productEePct: n.product_ee_pct ?? n.productEePct,
        linearReferencePct: n.linear_reference_pct ?? n.linearReferencePct,
      })),
    };
  },
};
