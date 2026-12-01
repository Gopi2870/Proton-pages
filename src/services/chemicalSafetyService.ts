import { apiClient, FORCE_MOCKS } from './api';
import {
  ReagentSafetyProfile,
  SafetyCompatibilityAudit,
} from '../types/chemicalSafety';

interface RawReagentSafety {
  id: string;
  name: string;
  formula: string;
  cas_number: string;
  compatibility_group: string;
  ghs_pictograms: string[];
  signal_word: string;
  nfpa: { health: number; flammability: number; instability: number; special?: string | null };
  flash_point_c?: number | null;
  storage_cabinet: string;
  ppe_required: string[];
  engineering_controls: string;
  spill_protocol: string;
  peroxide_former: boolean;
  water_reactive: boolean;
}

interface RawAuditResponse {
  selected_reagents: RawReagentSafety[];
  overall_risk_level: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  safe_to_mix_on_bench: boolean;
  warnings: Array<{
    reagent_a: string;
    reagent_b: string;
    severity: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
    reaction_class: string;
    toxic_byproducts: string[];
    mechanism_summary: string;
    mitigation: string;
  }>;
  required_ppe: string[];
  ventilation_requirement: string;
  storage_segregation: Array<{ cabinet: string; reagent_names: string[] }>;
  safety_disclaimer: string;
}

const FALLBACK_REAGENTS_RAW: RawReagentSafety[] = [
  {
    id: 'naocl-bleach',
    name: 'Sodium Hypochlorite (12.5% Solution)',
    formula: 'NaOCl',
    cas_number: '7681-52-9',
    compatibility_group: 'hypochlorite',
    ghs_pictograms: ['GHS03 Oxidizer', 'GHS05 Corrosive', 'GHS09 Environment'],
    signal_word: 'Danger',
    nfpa: { health: 3, flammability: 0, instability: 1, special: 'OX' },
    storage_cabinet: 'Oxidizer / Cool Vented Cabinet',
    ppe_required: ['Splash Goggles', 'Nitrile Gloves', 'Lab Coat'],
    engineering_controls: 'Fume Hood if handling concentrated solutions.',
    spill_protocol: 'Reduce with dilute sodium thiosulfate.',
    peroxide_former: false,
    water_reactive: false,
  },
  {
    id: 'hcl-conc',
    name: 'Hydrochloric Acid (37%)',
    formula: 'HCl',
    cas_number: '7647-01-0',
    compatibility_group: 'strong_acid',
    ghs_pictograms: ['GHS05 Corrosive', 'GHS07 Exclamation'],
    signal_word: 'Danger',
    nfpa: { health: 3, flammability: 0, instability: 1 },
    storage_cabinet: 'Dedicated Inorganic Corrosive Acid Cabinet',
    ppe_required: ['Splash Goggles', 'Nitrile/Neoprene Gloves', 'Lab Coat'],
    engineering_controls: 'Chemical Fume Hood.',
    spill_protocol: 'Neutralize with sodium carbonate.',
    peroxide_former: false,
    water_reactive: false,
  },
  {
    id: 'nh4oh-conc',
    name: 'Ammonium Hydroxide (28-30% NH3)',
    formula: 'NH4OH',
    cas_number: '1336-21-6',
    compatibility_group: 'amine_ammonia',
    ghs_pictograms: ['GHS05 Corrosive', 'GHS09 Environment'],
    signal_word: 'Danger',
    nfpa: { health: 3, flammability: 0, instability: 0 },
    storage_cabinet: 'Corrosive Base Cabinet (Vented)',
    ppe_required: ['Splash Goggles', 'Butyl Gloves', 'Lab Coat'],
    engineering_controls: 'Strict Fume Hood use.',
    spill_protocol: 'Neutralize cautiously with dilute acetic acid.',
    peroxide_former: false,
    water_reactive: false,
  },
];

const mapReagent = (r: RawReagentSafety): ReagentSafetyProfile => ({
  id: r.id,
  name: r.name,
  formula: r.formula,
  casNumber: r.cas_number,
  compatibilityGroup: r.compatibility_group,
  ghsPictograms: r.ghs_pictograms,
  signalWord: r.signal_word,
  nfpa: r.nfpa,
  flashPointC: r.flash_point_c,
  storageCabinet: r.storage_cabinet,
  ppeRequired: r.ppe_required,
  engineeringControls: r.engineering_controls,
  spillProtocol: r.spill_protocol,
  peroxideFormer: r.peroxide_former,
  waterReactive: r.water_reactive,
});

function buildLocalFallbackAudit(reagentIds: string[]): RawAuditResponse {
  const chosen = FALLBACK_REAGENTS_RAW.filter((r) => reagentIds.includes(r.id));
  const groups = new Set(chosen.map((c) => c.compatibility_group));
  const hasBleachAcid = groups.has('hypochlorite') && groups.has('strong_acid');
  return {
    selected_reagents: chosen,
    overall_risk_level: hasBleachAcid ? 'CRITICAL' : 'MODERATE',
    safe_to_mix_on_bench: false,
    warnings: hasBleachAcid
      ? [
          {
            reagent_a: 'Sodium Hypochlorite (12.5% Solution)',
            reagent_b: 'Hydrochloric Acid (37%)',
            severity: 'CRITICAL',
            reaction_class: 'Acidification of Hypochlorite -> Chlorine Gas',
            toxic_byproducts: ['Cl2 (g) Pulmonary Edema Gas'],
            mechanism_summary: 'Acid liberates acute toxic chlorine gas from hypochlorite.',
            mitigation: 'Never mix bleach with acids.',
          },
        ]
      : [],
    required_ppe: ['Splash Goggles', 'Nitrile Gloves', 'Lab Coat'],
    ventilation_requirement: 'Certified Chemical Fume Hood',
    storage_segregation: chosen.map((c) => ({
      cabinet: c.storage_cabinet,
      reagent_names: [c.name],
    })),
    safety_disclaimer:
      'Educational chemical compatibility screening reference only. Consult official SDS documents.',
  };
}

export const chemicalSafetyService = {
  async listReagents(search?: string): Promise<ReagentSafetyProfile[]> {
    const endpoint = search
      ? `/chemistry/safety/reagents?search=${encodeURIComponent(search)}`
      : '/chemistry/safety/reagents';
    const rawList = FORCE_MOCKS
      ? FALLBACK_REAGENTS_RAW
      : (await apiClient.get<RawReagentSafety[]>(endpoint, FALLBACK_REAGENTS_RAW)).data;
    return (rawList || []).map(mapReagent);
  },

  async auditCompatibility(
    reagentIds: string[],
    ambientTempC = 22.0,
    scaleMl = 50.0
  ): Promise<SafetyCompatibilityAudit> {
    const fallbackRaw = buildLocalFallbackAudit(reagentIds);
    const res = await apiClient.post<
      { reagent_ids: string[]; ambient_temp_c: number; scale_ml: number },
      RawAuditResponse
    >(
      '/chemistry/safety/compatibility-audit',
      { reagent_ids: reagentIds, ambient_temp_c: ambientTempC, scale_ml: scaleMl },
      fallbackRaw
    );
    const raw = res.data;
    return {
      selectedReagents: (raw.selected_reagents || []).map(mapReagent),
      overallRiskLevel: raw.overall_risk_level,
      safeToMixOnBench: raw.safe_to_mix_on_bench,
      warnings: (raw.warnings || []).map((w) => ({
        reagentA: w.reagent_a,
        reagentB: w.reagent_b,
        severity: w.severity,
        reactionClass: w.reaction_class,
        toxicByproducts: w.toxic_byproducts,
        mechanismSummary: w.mechanism_summary,
        mitigation: w.mitigation,
      })),
      requiredPpe: raw.required_ppe,
      ventilationRequirement: raw.ventilation_requirement,
      storageSegregation: (raw.storage_segregation || []).map((s) => ({
        cabinet: s.cabinet,
        reagentNames: s.reagent_names,
      })),
      safetyDisclaimer: raw.safety_disclaimer,
    };
  },
};
