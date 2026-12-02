import type {
  ExposureAssessmentRequest,
  ExposureAssessmentResponse,
  ToxicologySubstanceSpec,
} from '../types/toxicologyCompendium';

const FALLBACK_SUBSTANCES: ToxicologySubstanceSpec[] = [
  {
    id: 'benzene',
    name: 'Benzene',
    cas: '71-43-2',
    formula: 'C6H6',
    ghs_hazards: ['Flammable Liquid 2', 'Carcinogen 1A'],
    nfpa_health: 2,
    nfpa_flammability: 3,
    nfpa_reactivity: 0,
    tlv_twa_ppm: 0.5,
    pel_twa_ppm: 1.0,
    idlh_ppm: 500.0,
    ld50_oral_rat_mg_kg: 930.0,
    vapor_pressure_mmhg_25c: 95.2,
  },
  {
    id: 'acetone',
    name: 'Acetone',
    cas: '67-64-1',
    formula: 'C3H6O',
    ghs_hazards: ['Flammable Liquid 2', 'Eye Irrit 2'],
    nfpa_health: 1,
    nfpa_flammability: 3,
    nfpa_reactivity: 0,
    tlv_twa_ppm: 250.0,
    pel_twa_ppm: 1000.0,
    idlh_ppm: 2500.0,
    ld50_oral_rat_mg_kg: 5800.0,
    vapor_pressure_mmhg_25c: 231.0,
  },
];

export const toxicologyCompendiumService = {
  async listSubstances(): Promise<ToxicologySubstanceSpec[]> {
    try {
      const resp = await fetch('/api/v1/chemistry/toxicology/substances');
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = (await resp.json()) as { substances: ToxicologySubstanceSpec[] };
      return data.substances;
    } catch {
      return FALLBACK_SUBSTANCES;
    }
  },

  async assessExposure(req: ExposureAssessmentRequest): Promise<ExposureAssessmentResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/toxicology/assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as ExposureAssessmentResponse;
    } catch {
      const sub = FALLBACK_SUBSTANCES.find((s) => s.id === req.substance_id) ?? FALLBACK_SUBSTANCES[0];
      const twa = req.measured_concentration_ppm * (req.exposure_hours / 8);
      const tlvRatio = twa / sub.tlv_twa_ppm;
      const idlhRatio = req.measured_concentration_ppm / sub.idlh_ppm;
      const svc = (sub.vapor_pressure_mmhg_25c / 760) * 1_000_000;
      const vhr = svc / sub.tlv_twa_ppm;
      return {
        substance: sub,
        twa_8hr_ppm: Number(twa.toFixed(4)),
        tlv_ratio: Number(tlvRatio.toFixed(3)),
        idlh_ratio: Number(idlhRatio.toFixed(4)),
        saturated_vapor_ppm: Number(svc.toFixed(1)),
        vapor_hazard_ratio: Number(vhr.toFixed(1)),
        risk_classification:
          idlhRatio >= 1
            ? 'CRITICAL: Immediately Dangerous to Life or Health (IDLH)'
            : tlvRatio >= 1
              ? 'HIGH: Exceeds ACGIH TLV-TWA'
              : tlvRatio >= 0.5
                ? 'MODERATE: Action Level (>= 50% TLV-TWA)'
                : 'LOW: Within ACGIH TLV-TWA',
        control_recommendation: 'Maintain fume hood containment and personal air monitoring.',
      };
    }
  },
};
